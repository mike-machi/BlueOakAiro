// Offline behavioral tests only: synthetic records and a prepared-query fake, never a live DB.
import test from 'node:test';
import assert from 'node:assert/strict';
import {Readable} from 'node:stream';
import {createMysqlRepository} from '../server/mysql/repository.mjs';
import {createContentApi} from '../server/content-api.mjs';
import {fakeMysqlPool,fixture} from './helpers/fake-mysql.mjs';
const actorId='synthetic-live-admin', opts=expectedRevision=>({actorId,expectedRevision});
const env={CONTENT_SOURCE:'bundled',APP_ORIGIN:'https://school.example.org',STAFF_CONTENT_ENABLED:'true',ANNOUNCEMENTS_CONTENT_ENABLED:'true',PUBLIC_STAFF_ENABLED:'true',PUBLIC_ANNOUNCEMENTS_ENABLED:'true'};
const permissions=['content:read','content:write','content:publish'];
const initial=section=>{const f=fixture();return section==='staff'?{categories:f.categories,staff:f.staff}:{announcements:f.announcements};};
const setup=(flags={})=>{const pool=fakeMysqlPool();return {pool,repo:createMysqlRepository(flags,pool)};};
async function call(repo,section,{method='POST',body,flags={},perms=permissions,origin=env.APP_ORIGIN,authorize=true}={}) {
 const api=createContentApi({env:{...env,...flags},repository:repo,authorize:authorize?async()=>({id:actorId,permissions:perms}):async()=>null,logger:{error(){}}});
 const path=`/api/admin/sections/${section}/snapshot/update-live`;
 const req=Readable.from(body===undefined?[]:[Buffer.from(JSON.stringify(body))]);
 Object.assign(req,{method,url:path,headers:{'content-type':'application/json',origin},socket:{remoteAddress:'test-only'}});
 const res={writeHead(status,headers){this.status=status;this.headers=headers;},end(value){this.data=JSON.parse(value);}};
 await api(req,res,path);return res;
}
for(const section of ['staff','announcements']) {
 test(`${section}: one atomic operation initializes saved and public content with distinct immutable revisions`,async()=>{
  const {repo,pool}=setup(),before=pool.inspect();const next=await repo.updateSectionLive(section,initial(section),opts(0));
  assert.equal(next.revision,2);assert.equal(next[section][0].status,'published');
  assert.equal((await repo.readSectionDraft(section)).revision,2);assert.equal((await repo.readSectionPublic(section))[section].length,1);
  const s=pool.inspect();assert.notEqual(s.sectionStates[section].draft_revision_id,s.sectionStates[section].published_revision_id);
  assert.deepEqual(s.state,before.state);assert.deepEqual(s.councilState,before.councilState);
  const other=section==='staff'?'announcements':'staff';assert.deepEqual(s.sectionStates[other],before.sectionStates[other]);
  assert.equal(s.tables.activity_log.length,1);assert.equal(s.tables.activity_log[0].action,`update_${section}_live`);
  assert.deepEqual(s.tables.content_section_revisions.map(r=>r.workspace_revision),[1,2]);
 });
 test(`${section}: archive and restore update public visibility without a second publish`,async()=>{
  const {repo}=setup();let s=await repo.updateSectionLive(section,initial(section),opts(0));
  s=await repo.updateSectionLive(section,{[section]:[{...s[section][0],status:'archived'}]},opts(s.revision));
  assert.equal((await repo.readSectionPublic(section))[section].length,0);
  s=await repo.updateSectionLive(section,{[section]:[{...s[section][0],status:'draft'}]},opts(s.revision));
  assert.equal((await repo.readSectionPublic(section))[section].length,1);assert.equal(s[section][0].status,'published');
 });
 test(`${section}: stale/concurrent updates cannot overwrite another administrator`,async()=>{
  const {repo}=setup();const s=await repo.updateSectionLive(section,initial(section),opts(0));
  const r=await Promise.allSettled([repo.updateSectionLive(section,{[section]:s[section]},opts(s.revision)),repo.updateSectionLive(section,{[section]:s[section]},opts(s.revision))]);
  assert.equal(r.filter(x=>x.status==='fulfilled').length,1);assert.equal(r.find(x=>x.status==='rejected').reason.code,'SECTION_REVISION_CONFLICT');
  assert.equal((await repo.readSectionDraft(section)).revision,4);
 });
 test(`${section}: audit failure rolls back both revisions, both pointers and audit history`,async()=>{
  const {repo,pool}=setup();let s=await repo.updateSectionLive(section,initial(section),opts(0));const before=pool.inspect();pool.failAudit=true;
  await assert.rejects(()=>repo.updateSectionLive(section,{[section]:[{...s[section][0],status:'archived'}]},opts(s.revision)),/forced audit/);
  assert.deepEqual(pool.inspect(),before);
 });
}
test('Staff update preserves unrelated private people and category edits without publishing them',async()=>{
 const {repo}=setup(),data=initial('staff');data.staff.push({...data.staff[0],id:'second',name:'Public second'});
 let s=await repo.updateSectionLive('staff',data,opts(0));
 s.staff[0].name='Private first';s.staff[1].name='Private second';s.staff.push({...s.staff[0],id:'pending-new',name:'Private new'});s.categories[0].name='Private category';
 s=await repo.saveSectionDraft('staff',s,opts(s.revision));
 s=await repo.updateSectionLive('staff',{staff:[{...s.staff[0],name:'Reviewed first'}]},opts(s.revision));
 const pub=await repo.readSectionPublic('staff');
 assert.deepEqual(pub.staff.map(r=>r.name),['Reviewed first','Public second']);assert.equal(pub.categories[0].name,'Office');
 assert.equal(s.staff[1].name,'Private second');assert.equal(s.staff[2].name,'Private new');assert.equal(s.categories[0].name,'Private category');
});
test('new person brings only its required new category, not other private people',async()=>{
 const {repo}=setup();let s=await repo.updateSectionLive('staff',initial('staff'),opts(0));
 s.categories.push({id:'new-cat',name:'Teaching',sort_order:1});s.staff.push({...s.staff[0],id:'private-only',name:'Do not publish'});
 s=await repo.saveSectionDraft('staff',s,opts(s.revision));
 await repo.updateSectionLive('staff',{staff:[{...s.staff[0],id:'new-public',name:'New person',category_id:'new-cat'}]},opts(s.revision));
 const pub=await repo.readSectionPublic('staff');assert.deepEqual(pub.staff.map(r=>r.id),['staff-jane','new-public']);assert.ok(pub.categories.some(r=>r.id==='new-cat'));
});
test('announcement pin/date changes are public immediately and leave other saved private announcements unpublished',async()=>{
 const {repo}=setup(),data=initial('announcements');data.announcements.push({...data.announcements[0],id:'second',title:'Original second'});
 let s=await repo.updateSectionLive('announcements',data,opts(0));s.announcements[1].title='Private second';s=await repo.saveSectionDraft('announcements',s,opts(s.revision));
 await repo.updateSectionLive('announcements',{announcements:[{...s.announcements[0],pinned:false,date:'2026-12-17'}]},opts(s.revision));
 const pub=await repo.readSectionPublic('announcements');assert.equal(pub.announcements[0].pinned,false);assert.equal(pub.announcements[0].date,'2026-12-17');assert.equal(pub.announcements[1].title,'Original second');
});
test('API requires sign-in, both write+publish permissions and exact trusted origin before database access',async()=>{
 let accesses=0;const repo=new Proxy({},{get(){accesses++;throw Error('No DB expected');}});
 for(const perms of [[],['content:read'],['content:read','content:write'],['content:read','content:publish']]) assert.equal((await call(repo,'staff',{perms,body:{changes:initial('staff'),expected_revision:0}})).status,403);
 assert.equal((await call(repo,'staff',{authorize:false,body:{}})).status,401);
 assert.equal((await call(repo,'staff',{origin:'https://other.example.org',body:{}})).status,403);assert.equal(accesses,0);
});
test('API obeys both editing and public flags; it never silently saves privately or changes flags',async()=>{
 const {repo,pool}=setup(),before=pool.inspect();
 for(const section of ['staff','announcements']) for(const key of [`${section.toUpperCase()}_CONTENT_ENABLED`,`PUBLIC_${section.toUpperCase()}_ENABLED`]) {
  const r=await call(repo,section,{flags:{[key]:'false'},body:{changes:initial(section),expected_revision:0}});assert.equal(r.status,503);
 }
 assert.deepEqual(pool.inspect(),before);
});
test('API POST performs one update, rejects forged fields, foreign collections and malformed revisions',async()=>{
 const {repo,pool}=setup();let r=await call(repo,'staff',{body:{changes:initial('staff'),expected_revision:0}});assert.equal(r.status,200);assert.equal(r.data.data.revision,2);
 assert.equal((await repo.readSectionPublic('staff')).staff[0].name,'Jane Example');const before=pool.inspect();
 for(const body of [{changes:initial('staff'),expected_revision:2,actor_id:'forged'},{changes:{announcements:[]},expected_revision:2},{changes:{staff:[]},expected_revision:'2'},{changes:{staff:[{...initial('staff').staff[0],image:'javascript:bad'}]},expected_revision:2}]) assert.equal((await call(repo,'staff',{body})).status,400);
 assert.equal((await call(repo,'staff',{method:'PUT',body:{}})).status,405);assert.deepEqual(pool.inspect(),before);
});
test('missing managed photo, invalid actor and duplicate IDs never partially publish',async()=>{
 const {repo,pool}=setup(),before=pool.inspect(),changes=initial('staff');changes.staff[0].image='/api/public/photos/00000000-0000-4000-8000-000000000001';
 await assert.rejects(()=>repo.updateSectionLive('staff',changes,opts(0)),e=>e.code==='PHOTO_NOT_FOUND');
 await assert.rejects(()=>repo.updateSectionLive('staff',initial('staff'),{expectedRevision:0,actorId:''}),e=>e.code==='ACTOR_REQUIRED');
 const duplicate=initial('staff');duplicate.staff.push(duplicate.staff[0]);await assert.rejects(()=>repo.updateSectionLive('staff',duplicate,opts(0)),e=>e.code==='INVALID_SECTION_CHANGE');
 assert.deepEqual(pool.inspect(),before);
});
test('category rename/order is public immediately without publishing unrelated private people',async()=>{
 const {repo}=setup();let s=await repo.updateSectionLive('staff',initial('staff'),opts(0));
 s.staff[0].name='Private correction';s=await repo.saveSectionDraft('staff',s,opts(s.revision));
 await repo.updateSectionLive('staff',{categories:[{...s.categories[0],name:'Reviewed office',sort_order:2}]},opts(s.revision));
 const pub=await repo.readSectionPublic('staff');assert.equal(pub.categories[0].name,'Reviewed office');assert.equal(pub.categories[0].sort_order,2);assert.equal(pub.staff[0].name,'Jane Example');
});
test('managed staff photo becomes public with the same Save & Update, and archiving removes its authorization',async()=>{
 const {repo}=setup({PHOTO_UPLOADS_ENABLED:'true'});const photo=await repo.savePhoto({content_type:'image/webp',data_url:'data:image/webp;base64,UklGRg==',size_bytes:4,width:1,height:1,sha256:'b'.repeat(64)},{actorId});
 const data=initial('staff');data.staff[0].image=photo.url;let s=await repo.updateSectionLive('staff',data,opts(0));
 const {createSectionRoutes}=await import('../server/section-api.mjs');const routes=createSectionRoutes({env:{...env,PHOTO_UPLOADS_ENABLED:'true'},getRepo:()=>repo}),id=photo.url.split('/').at(-1);
 assert.equal(await routes.staffPhotoUsed(id),true);s=await repo.updateSectionLive('staff',{staff:[{...s.staff[0],status:'archived'}]},opts(s.revision));assert.equal(await routes.staffPhotoUsed(id),false);
});
test('pin/order actions apply immediately but cannot publish pending private record edits',async()=>{
 for(const [section,fieldMode,field,value] of [['staff','order','sort_order',3],['announcements','pin','pinned',false]]){
  const {repo,pool}=setup();let s=await repo.updateSectionLive(section,initial(section),opts(0));
  s=await repo.updateSectionLive(section,{[section]:[{...s[section][0],[field]:value,status:'draft'}]},{...opts(s.revision),fieldMode});
  assert.equal((await repo.readSectionPublic(section))[section][0][field],value);
  const text=section==='staff'?'name':'title';s[section][0][text]='Private pending correction';s=await repo.saveSectionDraft(section,s,opts(s.revision));const before=pool.inspect();
  await assert.rejects(()=>repo.updateSectionLive(section,{[section]:[{...s[section][0],[field]:field==='pinned'?!value:4}]},{...opts(s.revision),fieldMode}),e=>e.code==='SECTION_PRIVATE_EDIT_REVIEW');assert.deepEqual(pool.inspect(),before);
 }
});
test('display actions reject extra field changes and unknown action modes without writes',async()=>{
 const {repo,pool}=setup();const s=await repo.updateSectionLive('announcements',initial('announcements'),opts(0)),before=pool.inspect();
 await assert.rejects(()=>repo.updateSectionLive('announcements',{announcements:[{...s.announcements[0],pinned:false,title:'Unreviewed title'}]},{...opts(s.revision),fieldMode:'pin'}),e=>e.code==='SECTION_CHANGE_SCOPE');
 await assert.rejects(()=>repo.updateSectionLive('announcements',{announcements:s.announcements},{...opts(s.revision),fieldMode:'unknown'}),e=>e.code==='SECTION_CHANGE_SCOPE');assert.deepEqual(pool.inspect(),before);
});
test('failure creating public revision rolls back the preceding draft revision',async()=>{
 const pool=fakeMysqlPool();const wrapped={...pool,getConnection:async()=>{const c=await pool.getConnection();return {...c,execute:async(sql,params)=>{if(sql.startsWith('INSERT INTO content_section_revisions')&&params[2]==='update_staff_live')throw Error('forced publication failure');return c.execute(sql,params);}};}};
 const repo=createMysqlRepository({},wrapped),before=pool.inspect();await assert.rejects(()=>repo.updateSectionLive('staff',initial('staff'),opts(0)),/forced publication failure/);assert.deepEqual(pool.inspect(),before);
});
