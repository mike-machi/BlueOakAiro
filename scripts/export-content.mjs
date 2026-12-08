// Build-time export of bundled metadata only, never browser drafts or file bytes.
import { createServer } from 'vite';
import { stat, writeFile, rename, rm } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
const vite=await createServer({configFile:false,server:{middlewareMode:true},optimizeDeps:{noDiscovery:true,entries:[],include:[]},appType:'custom',logLevel:'error'});
try{
  const {createPreviewSeed}=await vite.ssrLoadModule('/src/admin/data/preview-service.ts');
  const {validateSnapshot}=await import('../server/content-model.mjs');
  const {reconcileMeetings}=await import('../server/reconcile-import.mjs');
  const seed=createPreviewSeed();
  if(seed.warnings.length)throw Error('Bundled metadata has warnings; review before import.');
  const proposed=reconcileMeetings(seed.data);
  if(proposed.review.requires_acknowledgement && !process.argv.includes('--reconcile-duplicates')) throw Error('Duplicate historical meetings need reconciliation. Run with --reconcile-duplicates to export a proposal with a mandatory import-review acknowledgement.');
  const data=validateSnapshot(proposed.data);
  const {archivedYears}=await vite.ssrLoadModule('/src/data/archived-meetings.ts');
  const {parseLegacyMeetingDate}=await vite.ssrLoadModule('/src/admin/data/legacy-dates.ts');
  const sourceLinks=archivedYears.flatMap(y=>y.committees.flatMap(c=>c.meetings.flatMap(m=>['agendaUrls','minutesUrls','packetUrls'].flatMap(k=>(m[k]||[]).map(d=>d.url)))));
  const retained=new Set(data.meetings.flatMap(m=>m.documents.map(d=>d.url)));
  const missing=[...new Set(sourceLinks)].filter(url=>!retained.has(url));
  if(missing.length)throw Error('Export is incomplete: some source archive URLs are missing. Review the source metadata.');
  const dateReview=[];
  for(const year of archivedYears)for(const c of year.committees)for(const meeting of c.meetings){
    const parsed=parseLegacyMeetingDate(meeting.date);
    if(!parsed)throw Error('An archive date cannot be normalized safely. Review the original source.');
    const start=Number(parsed.date.slice(0,4))-(Number(parsed.date.slice(5,7))<7?1:0);
    const mismatch=`${start}/${start+1}`!==year.year;
    if(Number.isNaN(new Date(meeting.date).valueOf())||parsed.qualifier||mismatch)dateReview.push({source_year:year.year,committee:c.abbrev,source_label:meeting.date,normalized_date:parsed.date,retained_qualifier:parsed.qualifier,fiscal_year_mismatch:mismatch,reschedule_review_required:/reschedul/i.test(parsed.qualifier)});
  }
  const publicRoot=resolve('public'),missingAssets=[];
  for(const url of retained){
    if(!url.startsWith('/docs/'))continue;
    const file=resolve(publicRoot,'.'+url.split(/[?#]/)[0]);
    if(!file.startsWith(publicRoot+sep))throw Error('Unsafe asset path in bundled metadata.');
    try{if(!(await stat(file)).isFile())missingAssets.push(url);}catch{missingAssets.push(url);}
  }
  Object.assign(proposed.review,{requires_acknowledgement:true,date_normalizations:dateReview,source_archive_link_occurrences:sourceLinks.length,source_archive_unique_urls:new Set(sourceLinks).size,retained_document_entries:data.meetings.flatMap(m=>m.documents).length,missing_source_urls:missing,missing_local_asset_urls:missingAssets,asset_check:'Existence only; no PDF content, destination, upload or availability is certified.'});
  const json=JSON.stringify({schema_version:1,exported_at:new Date().toISOString(),mode:'disconnected-preview',...data,migration_review:proposed.review},null,2)+'\n';
  const index=process.argv.indexOf('--output');
  if(index>=0){
    if(!process.argv[index+1]||process.argv[index+1].startsWith('--'))throw Error('--output requires a filename.');
    const output=resolve(process.argv[index+1]),temporary=`${output}.tmp-${process.pid}`;
    try{await writeFile(temporary,json);await rename(temporary,output);}finally{await rm(temporary,{force:true});}
    console.error('Prepared seed written atomically. No database was contacted.');
  }else process.stdout.write(json);
}finally{await vite.close();}
