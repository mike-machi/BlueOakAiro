import test from 'node:test';
import assert from 'node:assert/strict';
import { Readable } from 'node:stream';
import { createMysqlRepository } from '../server/mysql/repository.mjs';
import { createContentApi } from '../server/content-api.mjs';
import { validateSection } from '../server/section-model.mjs';
import { createSectionRoutes } from '../server/section-api.mjs';
import { fakeMysqlPool, fixture } from './helpers/fake-mysql.mjs';
const actorId='synthetic-section-admin', opts=expectedRevision=>({actorId,expectedRevision});
const staff=()=>{const f=fixture();return {categories:f.categories,staff:f.staff};};
const news=()=>({announcements:fixture().announcements});
const setup=()=>{const pool=fakeMysqlPool();return {pool,repo:createMysqlRepository({},pool)};};
const env={CONTENT_SOURCE:'bundled',APP_ORIGIN:'https://school.example.org',STAFF_CONTENT_ENABLED:'true',ANNOUNCEMENTS_CONTENT_ENABLED:'true',PUBLIC_STAFF_ENABLED:'true',PUBLIC_ANNOUNCEMENTS_ENABLED:'true'};
const authorize=async()=>({id:actorId,permissions:['content:read','content:write','content:publish']});
async function call(api,path,method='GET',body,headers={}) {
  const req=Readable.from(body===undefined?[]:[Buffer.from(typeof body==='string'?body:JSON.stringify(body))]);
  Object.assign(req,{method,url:path,headers:{...(body===undefined?{}:{'content-type':'application/json',origin:env.APP_ORIGIN}),...headers},socket:{remoteAddress:'synthetic-client'}});
  const res={status:0,writeHead(status,h){this.status=status;this.headers=h;},end(value){this.value=value;}};
  await api(req,res,path);
  return {status:res.status,headers:res.headers,data:res.value?JSON.parse(res.value):null};
}
test('Staff photo authorization uses published records, obeys flags, and never exposes old workspace staff photos',async()=>{
  const id='00000000-0000-4000-8000-000000000001',url='/api/public/photos/'+id;
  const {repo}=setup();let data=staff();data.staff[0].image=url;
  // Test-only stored image metadata: no upload or production image is used.
  const pool=fakeMysqlPool(),r=createMysqlRepository({PHOTO_UPLOADS_ENABLED:'true'},pool);
  const photo=await r.savePhoto({content_type:'image/webp',data_url:'data:image/webp;base64,UklGRg==',size_bytes:4,width:1,height:1,sha256:'a'.repeat(64)},{actorId});
  data.staff[0].image=photo.url;
  let s=await r.saveSectionDraft('staff',data,opts(0));
  const routes=createSectionRoutes({env:{...env,PHOTO_UPLOADS_ENABLED:'true'},getRepo:()=>r});
  const storedId=photo.url.split('/').at(-1);
  assert.equal(await routes.staffPhotoUsed(storedId),false);
  s=await r.publishSection('staff',opts(s.revision));assert.equal(await routes.staffPhotoUsed(storedId),true);
  s.staff[0].status='archived';s=await r.saveSectionDraft('staff',s,opts(s.revision));assert.equal(await routes.staffPhotoUsed(storedId),true);
  await r.publishSection('staff',opts(s.revision));assert.equal(await routes.staffPhotoUsed(storedId),false);
  const disabled=createSectionRoutes({env:{...env,PUBLIC_STAFF_ENABLED:'false',PHOTO_UPLOADS_ENABLED:'true'},getRepo:()=>repo});assert.equal(await disabled.staffPhotoUsed(storedId),false);
  const legacy=fixture();legacy.staff[0].image=url;
  const api=makeApi({readSectionPublic:async()=>({categories:[],staff:[]}),readPublic:async()=>legacy,readCouncilPublic:async()=>({people:[]})},{env:{...env,CONTENT_SOURCE:'mysql',PHOTO_UPLOADS_ENABLED:'true'}});
  assert.equal((await call(api,url)).status,404);
});
const makeApi=(repo,overrides={})=>createContentApi({env,repository:repo,authorize,logger:{error(){}},...overrides});
test('section input rejects foreign fields, unsafe links, unknown sections and duplicate identifiers',()=>{
  assert.throws(()=>validateSection('councils',{}),e=>e.code==='SECTION_NOT_FOUND');
  assert.throws(()=>validateSection('staff',{...staff(),announcements:[]}),/Unknown field/);
  const bad=news();bad.announcements[0].link='javascript:alert(1)';assert.throws(()=>validateSection('announcements',bad));
  const dup=staff();dup.staff.push(dup.staff[0]);assert.throws(()=>validateSection('staff',dup),/Duplicate/);
});
test('first read is empty revision zero and cannot be published before saving',async()=>{
  const {repo}=setup();assert.deepEqual(await repo.readSectionDraft('staff'),{categories:[],staff:[],revision:0});
  await assert.rejects(()=>repo.publishSection('staff',opts(0)),e=>e.code==='SECTION_DRAFT_REQUIRED');
  await assert.rejects(()=>repo.readSectionPublic('staff'),e=>e.code==='SECTION_NOT_PUBLISHED');
});
test('Staff saves stay private; publishing strips editorial metadata and retains category ordering',async()=>{
  const {repo}=setup();const saved=await repo.saveSectionDraft('staff',staff(),opts(0));
  assert.equal(saved.staff[0].status,'draft');await assert.rejects(()=>repo.readSectionPublic('staff'));
  const published=await repo.publishSection('staff',opts(saved.revision));assert.equal(published.staff[0].status,'published');
  const dto=await repo.readSectionPublic('staff');assert.equal(dto.staff[0].name,'Jane Example');
  for(const key of ['status','revision','updated_at'])assert.equal(key in dto.staff[0],false);
  assert.equal(dto.categories[0].id,dto.staff[0].category_id);
});
test('Staff and Announcements have independent revisions and publishing cannot publish pending edits elsewhere',async()=>{
  const {repo,pool}=setup();const untouched=pool.inspect();
  let a=await repo.saveSectionDraft('staff',staff(),opts(0)),b=await repo.saveSectionDraft('announcements',news(),opts(0));
  a=await repo.publishSection('staff',opts(a.revision));b=await repo.publishSection('announcements',opts(b.revision));
  a.staff[0].name='Private staff correction';a=await repo.saveSectionDraft('staff',a,opts(a.revision));
  b.announcements[0].title='Published announcement';b=await repo.saveSectionDraft('announcements',b,opts(b.revision));
  await repo.publishSection('announcements',opts(b.revision));
  assert.equal((await repo.readSectionPublic('staff')).staff[0].name,'Jane Example');
  assert.equal((await repo.readSectionDraft('staff')).revision,a.revision);
  assert.equal((await repo.readSectionPublic('announcements')).announcements[0].title,'Published announcement');
  const after=pool.inspect();assert.deepEqual(after.state,untouched.state);assert.deepEqual(after.councilState,untouched.councilState);
  for(const key of Object.keys(untouched.tables).filter(k=>!['activity_log','content_section_revisions'].includes(k)))assert.deepEqual(after.tables[key],untouched.tables[key]);
});
test('stale saves and stale publication are rejected; concurrent same-revision saves have one winner',async()=>{
  const {repo}=setup();const s=await repo.saveSectionDraft('staff',staff(),opts(0));
  const result=await Promise.allSettled([repo.saveSectionDraft('staff',s,opts(1)),repo.saveSectionDraft('staff',s,opts(1))]);
  assert.equal(result.filter(r=>r.status==='fulfilled').length,1);
  assert.equal(result.find(r=>r.status==='rejected').reason.code,'SECTION_REVISION_CONFLICT');
  await assert.rejects(()=>repo.publishSection('staff',opts(1)),e=>e.code==='SECTION_REVISION_CONFLICT');
});
test('archiving and restoring only take effect publicly after publishing, and deletion is rejected',async()=>{
  const {repo}=setup();let s=await repo.saveSectionDraft('staff',staff(),opts(0));s=await repo.publishSection('staff',opts(s.revision));
  await assert.rejects(()=>repo.saveSectionDraft('staff',{categories:s.categories,staff:[]},opts(s.revision)),/Permanent deletion/);
  s.staff[0].status='archived';s=await repo.saveSectionDraft('staff',s,opts(s.revision));assert.equal((await repo.readSectionPublic('staff')).staff.length,1);
  s=await repo.publishSection('staff',opts(s.revision));assert.equal((await repo.readSectionPublic('staff')).staff.length,0);
  s.staff[0].status='draft';s=await repo.saveSectionDraft('staff',s,opts(s.revision));await repo.publishSection('staff',opts(s.revision));assert.equal((await repo.readSectionPublic('staff')).staff.length,1);
});
test('announcement dates, pins, archive state and descriptions survive draft/public rounds',async()=>{
  const {repo}=setup();let s=await repo.saveSectionDraft('announcements',news(),opts(0));s=await repo.publishSection('announcements',opts(s.revision));
  const publicData=await repo.readSectionPublic('announcements');assert.equal(publicData.announcements[0].pinned,true);assert.equal(publicData.announcements[0].date,'2026-09-01');
  s.announcements[0].status='archived';s=await repo.saveSectionDraft('announcements',s,opts(s.revision));await repo.publishSection('announcements',opts(s.revision));assert.deepEqual(await repo.readSectionPublic('announcements'),{announcements:[]});
});
test('audit failure atomically rolls back payload and pointers',async()=>{
  const {repo,pool}=setup();let s=await repo.saveSectionDraft('staff',staff(),opts(0));const before=pool.inspect();pool.failAudit=true;
  await assert.rejects(()=>repo.publishSection('staff',opts(s.revision)),/forced audit/);assert.deepEqual(pool.inspect(),before);
});
test('section writes require actor and exact integer revisions, and missing photos fail safely',async()=>{
  const {repo,pool}=setup();
  for(const value of [undefined,-1,'0',0.5])await assert.rejects(()=>repo.saveSectionDraft('staff',staff(),opts(value)),e=>e.code==='REVISION_REQUIRED');
  await assert.rejects(()=>repo.saveSectionDraft('staff',staff(),{actorId:'',expectedRevision:0}),e=>e.code==='ACTOR_REQUIRED');
  const s=staff();s.staff[0].image='/api/public/photos/00000000-0000-4000-8000-000000000001';
  await assert.rejects(()=>repo.saveSectionDraft('staff',s,opts(0)),e=>e.code==='PHOTO_NOT_FOUND');assert.equal(pool.inspect().sectionStates.staff.revision,0);
});
test('new flags default off without repository access',async()=>{
  const api=createContentApi({env:{},repository:new Proxy({},{get(){throw Error('No database access expected');}})});
  const result=await call(api,'/api/content-status');for(const key of ['staff_content_enabled','announcements_content_enabled','public_staff_enabled','public_announcements_enabled'])assert.equal(result.data[key],false);
  assert.equal((await call(api,'/api/public/sections/staff/snapshot')).status,503);
});
test('section routes retain auth, read/write/publish permissions and exact-origin checks',async()=>{
  const {repo}=setup(),path='/api/admin/sections/staff/snapshot';
  assert.equal((await call(makeApi(repo,{authorize:undefined}),path)).status,503);
  assert.equal((await call(makeApi(repo,{authorize:async()=>null}),path)).status,401);
  const readOnly=makeApi(repo,{authorize:async()=>({id:actorId,permissions:['content:read']})});
  assert.equal((await call(readOnly,path,'PUT',{data:staff(),expected_revision:0})).status,403);
  assert.equal((await call(readOnly,path+'/publish','POST',{expected_revision:0})).status,403);
  const api=makeApi(repo);
  assert.equal((await call(api,path,'PUT',{data:staff(),expected_revision:0},{origin:'https://evil.example.org'})).status,403);
  assert.equal((await call(api,path,'PUT',{data:staff(),expected_revision:0,actor_id:'forged'})).status,400);
  assert.equal((await call(api,path,'DELETE',{})).status,405);
});
test('API exposes published sections while CONTENT_SOURCE stays bundled and keeps school snapshot disabled',async()=>{
  const {repo}=setup(),api=makeApi(repo),path='/api/admin/sections/staff/snapshot';
  let r=await call(api,path,'PUT',{data:staff(),expected_revision:0});assert.equal(r.status,200);
  assert.equal((await call(api,'/api/public/sections/staff/snapshot')).data.error.code,'SECTION_NOT_PUBLISHED');
  r=await call(api,path+'/publish','POST',{expected_revision:r.data.data.revision});assert.equal(r.status,200);
  const p=await call(api,'/api/public/sections/staff/snapshot');assert.equal(p.status,200);assert.equal(p.data.data.staff[0].name,'Jane Example');assert.equal(p.headers['Cache-Control'],'no-store');
  assert.equal((await call(api,'/api/public/snapshot')).data.error.code,'CONTENT_SOURCE_BUNDLED');
});
test('private enablement never enables public delivery; disabled section writes are locked',async()=>{
  const {repo}=setup();let api=makeApi(repo,{env:{...env,PUBLIC_STAFF_ENABLED:'false'}});
  assert.equal((await call(api,'/api/admin/sections/staff/snapshot')).status,200);
  assert.equal((await call(api,'/api/public/sections/staff/snapshot')).data.error.code,'PUBLIC_SECTION_DISABLED');
  api=makeApi(repo,{env:{...env,STAFF_CONTENT_ENABLED:'false'}});assert.equal((await call(api,'/api/admin/sections/staff/snapshot','PUT',{data:staff(),expected_revision:0})).data.error.code,'SECTION_EDITING_DISABLED');
});
