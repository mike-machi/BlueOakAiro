import test,{before,after} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'vite';
let vite,parse,views,seed,archives;
before(async()=>{
  vite=await createServer({configFile:false,server:{middlewareMode:true},optimizeDeps:{noDiscovery:true,entries:[],include:[]},appType:'custom',logLevel:'error'});
  ({parseLegacyMeetingDate:parse}=await vite.ssrLoadModule('/src/admin/data/legacy-dates.ts'));
  ({databasePublicViews:views}=await vite.ssrLoadModule('/src/lib/public-content-views.ts'));
  ({archivedYears:archives}=await vite.ssrLoadModule('/src/data/archived-meetings.ts'));
  const {createPreviewSeed}=await vite.ssrLoadModule('/src/admin/data/preview-service.ts');seed=createPreviewSeed();
});
after(async()=>{await vite?.close();});
test('legacy dates normalize ordinals, preserve qualifiers and reject invented dates',()=>{
  assert.deepEqual(parse('July 12th, 2023'),{date:'2023-07-12',qualifier:''});
  assert.deepEqual(parse('May 8, 2024View'),{date:'2024-05-08',qualifier:''});
  assert.deepEqual(parse('September 10, 2024 Special Presentation'),{date:'2024-09-10',qualifier:'Special Presentation'});
  assert.equal(parse('February 30th, 2023'),null);assert.equal(parse('July 2023'),null);
  assert.match(parse('September 6th, 2022 (Rescheduled to Sept. 14th)').qualifier,/Rescheduled/);
});
test('preview seed preserves every source archive URL without persistent writes',()=>{
  const expected=archives.flatMap(y=>y.committees.flatMap(c=>c.meetings.flatMap(m=>['agendaUrls','minutesUrls','packetUrls'].flatMap(k=>(m[k]||[]).map(d=>d.url)))));
  const actual=new Set(seed.data.meetings.flatMap(m=>m.documents.map(d=>d.url)));
  assert.equal(seed.warnings.length,0);for(const url of expected)assert.ok(actual.has(url),url);
});
test('public adapter retains all attachment parts and derives July-June years',()=>{
  const data=structuredClone(seed.data);const publicViews=views(data,new Date('2026-12-08T12:00:00Z'));
  assert.equal(publicViews.currentFiscalYear.label,'2026–2027');
  const current=publicViews.committees.flatMap(c=>c.meetings).flatMap(m=>m.documents||[]);
  const archived=publicViews.archivedYears.flatMap(y=>y.committees.flatMap(c=>c.meetings.flatMap(m=>['agendaUrls','minutesUrls','packetUrls'].flatMap(k=>m[k]||[]))));
  assert.equal(current.length+archived.length,data.meetings.flatMap(m=>m.documents).length);
  assert.ok(publicViews.archivedYears.some(y=>y.committees.some(c=>c.meetings.some(m=>m.packetUrls?.length>1))));
  assert.equal(views(data,new Date('2026-06-30T12:00:00Z')).currentFiscalYear.label,'2025–2026');
  assert.equal(views(data,new Date('2026-07-01T12:00:00Z')).currentFiscalYear.label,'2026–2027');
});
test('prepared import retains source coverage and requires acknowledgement, with no certified links',async()=>{
  const raw=JSON.parse(await readFile(new URL('../server/mysql/bundled-seed.json',import.meta.url),'utf8'));
  assert.equal(raw.migration_review.requires_acknowledgement,true);
  assert.deepEqual(raw.migration_review.missing_source_urls,[]);
  assert.equal(raw.migration_review.retained_document_entries,raw.meetings.flatMap(m=>m.documents).length);
  assert.ok(raw.meetings.flatMap(m=>m.documents).every(d=>d.verification_state==='unverified'));
});
test('public readers use the provider and do not read admin draft state',async()=>{
  for(const name of ['src/pages/FacultyStaffPage.tsx','src/pages/AgendasMinutesPage.tsx','src/pages/ArchivedMeetingsPage.tsx','src/components/home/Announcements.tsx']){
    const source=await readFile(name,'utf8');assert.match(source,/usePublicContent|useSectionPublicContent/);assert.match(source,/PublicContentNotice/);assert.doesNotMatch(source,/usePreview|PreviewProvider/);
  }
  const browser=await readFile('src/lib/content-api.ts','utf8');assert.doesNotMatch(browser,/DB_PASSWORD|process\.env|mysql2|supabase/);
});
