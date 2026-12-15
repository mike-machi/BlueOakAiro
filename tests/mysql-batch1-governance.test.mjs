import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import sharp from 'sharp';
import {createMysqlRepository} from '../server/mysql/repository.mjs';
import {createContentApi} from '../server/content-api.mjs';
import {normalizePhoto} from '../server/photos.mjs';
import {validateGovernance,publicGovernance} from '../server/governance-model.mjs';
import {publicSnapshot} from '../server/content-model.mjs';
import {fakeMysqlPool,fixture} from './helpers/fake-mysql-batch1.mjs';

// Behavioral fake only: these tests do not connect to or migrate a MySQL server.
const actorId='verified-council-test';
const origin='https://school.example.org';
const options=revision=>({expectedRevision:revision,actorId});
const meta=id=>({id,status:'draft',reviewed:true,review_note:'Private review note',source_url:'/community/charter-council'});
function councilFixture(){return {
  schema_version:2,
  people:[{...meta('person-alex'),display_name:'Alex Example',public_email:'alex@example.org',bio:'School volunteer',image:'',imageAlt:''}],
  positions:[{...meta('seat-chair'),committee_key:'bocc',section:'members',role:'Chair',representation:'Parent',grade_label:'',classroom_label:'',teacher_label:'',sort_order:0,show_vacancy:false},
    {...meta('seat-vacant'),committee_key:'bofc',section:'members',role:'Community seat',representation:'Community',grade_label:'',classroom_label:'',teacher_label:'',sort_order:0,show_vacancy:true}],
  appointments:[{...meta('appointment-alex'),person_id:'person-alex',position_id:'seat-chair',term_start:'2026-01',term_end:'2027-01',nominated:'',school_year:'2026–2027',note:'',email_override:'chair@example.org',show_email:false,show_photo:false}],
};}
async function initialized(){
  const pool=fakeMysqlPool(),repository=createMysqlRepository({COUNCIL_MEMBERSHIP_ENABLED:'true',PHOTO_UPLOADS_ENABLED:'true'},pool),source=fixture();source.meetings=[];
  let content=await repository.importSnapshot(source,{actorId});
  content=await repository.publish(options(content.revision));
  return {pool,repository,content};
}
async function serve(t,repository,extra={}){
  const api=createContentApi({env:{CONTENT_SOURCE:'mysql',APP_ORIGIN:origin,COUNCIL_MEMBERSHIP_ENABLED:'true',PHOTO_UPLOADS_ENABLED:'true'},repository,authorize:async()=>({id:actorId,permissions:['content:read','content:write','content:publish']}),logger:{error(){}},...extra});
  const server=createServer((req,res)=>{void api(req,res,new URL(req.url,'http://local').pathname);});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(async()=>{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));});
  return async(path,method='GET',body,headers={})=>{
    const response=await fetch(`http://127.0.0.1:${server.address().port}${path}`,{method,headers:{Origin:origin,...(body===undefined?{}:{'Content-Type':'application/json'}),...headers},...(body===undefined?{}:{body:JSON.stringify(body)})});
    const bytes=Buffer.from(await response.arrayBuffer());
    return {status:response.status,headers:response.headers,bytes,value:response.headers.get('content-type')?.includes('application/json')?JSON.parse(bytes.toString()):null};
  };
}
const snapshotPath='/api/admin/governance/snapshot';

test('council reconciliation is private, maps stable IDs and replay does not duplicate records',async()=>{
  const {pool,repository}=await initialized(),before=pool.inspect();
  const first=await repository.reconcileCouncilDraft(councilFixture(),options(0));
  assert.equal(first.schema_version,2);assert.equal(first.revision,1);
  assert.notEqual(first.people[0].id,'person-alex');
  assert.equal(first.appointments[0].person_id,first.people[0].id);
  assert.equal(first.appointments[0].position_id,first.positions[0].id);
  assert.deepEqual(await repository.readCouncilPublic(),{people:[],positions:[],appointments:[]});
  const replay=await repository.reconcileCouncilDraft(councilFixture(),options(0));
  assert.deepEqual(replay,first);
  assert.equal(pool.inspect().tables.governance_revisions.length,1);
  assert.equal(pool.inspect().tables.governance_people.length,1);
  assert.deepEqual(pool.inspect().state,before.state);
  const changed=councilFixture();changed.people[0].display_name='Changed proposal';
  await assert.rejects(()=>repository.reconcileCouncilDraft(changed,options(1)),e=>e.code==='COUNCIL_RECONCILE_NOT_EMPTY');
});

test('council and content publication are isolated in both directions, including dirty news and meetings',async()=>{
  const {pool,repository}=await initialized();
  const publishedContent=await repository.readPublic();
  let content=await repository.readDraft();content.staff[0].name='Unpublished staff edit';content.announcements[0].title='Unpublished news edit';
  const meeting=fixture().meetings[0];meeting.committee_id=content.committees[0].id;content.meetings.push(meeting);
  content=await repository.saveDraft(content,options(content.revision));
  const privateContent=await repository.readDraft(),contentState=pool.inspect().state;
  let council=await repository.reconcileCouncilDraft(councilFixture(),options(0));
  council=await repository.publishCouncil(options(council.revision));
  assert.deepEqual(publicSnapshot(await repository.readPublic()),publicSnapshot(publishedContent));
  assert.deepEqual(await repository.readDraft(),privateContent);
  assert.deepEqual(pool.inspect().state,contentState);
  const publishedCouncil=await repository.readCouncilPublic();
  council.people[0].display_name='Unpublished council edit';
  council=await repository.saveCouncilDraft(council,options(council.revision));
  // Remove the unreviewed meeting by archiving, not deleting, so content can publish.
  content.meetings[0].status='archived';
  content=await repository.saveDraft(content,options(content.revision));
  const councilState=pool.inspect().councilState;
  await repository.publish(options(content.revision));
  assert.deepEqual(await repository.readCouncilPublic(),publishedCouncil);
  assert.equal((await repository.readCouncilDraft()).people[0].display_name,'Unpublished council edit');
  assert.deepEqual(pool.inspect().councilState,councilState);
  assert.ok(pool.inspect().tables.activity_log.some(r=>r.action==='publish_council'&&r.actor_id===actorId));
});

test('trusted admin entries publish without approval flags while revision and relationship validation remain',async()=>{
  const {pool,repository}=await initialized();
  const raw=councilFixture();for(const kind of ['people','positions','appointments'])for(const row of raw[kind])row.reviewed=false;
  let data=await repository.reconcileCouncilDraft(raw,options(0));
  assert.equal((await repository.readCouncilPublic()).people.length,0);
  const before=pool.inspect();
  await assert.rejects(()=>repository.saveCouncilDraft(data,options(0)),e=>e.code==='COUNCIL_REVISION_CONFLICT');
  const removed=structuredClone(data);removed.appointments=[];
  await assert.rejects(()=>repository.saveCouncilDraft(removed,options(data.revision)),/Permanent deletion/);
  const orphan=structuredClone(data);orphan.appointments[0].person_id='missing';
  await assert.rejects(()=>repository.saveCouncilDraft(orphan,options(data.revision)),/existing person/);
  const duplicate=structuredClone(data);duplicate.appointments.push({...duplicate.appointments[0],id:'second-appointment'});
  await assert.rejects(()=>repository.saveCouncilDraft(duplicate,options(data.revision)),/more than one active appointment/);
  const archived=structuredClone(data);archived.people[0].status='archived';
  await assert.rejects(()=>repository.saveCouncilDraft(archived,options(data.revision)),/Archive active appointments/);
  assert.deepEqual(pool.inspect(),before);
  data=await repository.saveCouncilDraft(data,options(data.revision));
  assert.ok(Object.values({people:data.people,positions:data.positions,appointments:data.appointments}).flat().every(row=>row.reviewed===false));
  await repository.publishCouncil(options(data.revision));
  assert.equal((await repository.readCouncilPublic()).people.length,1);
  assert.equal((await repository.readCouncilPublic()).appointments.length,1);
});

test('audit failure rolls back every council row, revision and state change',async()=>{
  const {pool,repository}=await initialized(),before=pool.inspect();pool.failAudit=true;
  await assert.rejects(()=>repository.reconcileCouncilDraft(councilFixture(),options(0)),/forced audit failure/);
  assert.deepEqual(pool.inspect(),before);
  assert.ok(pool.rollbacks>0);
});

test('public council projection excludes editorial fields, draft records and hidden contact fields',()=>{
  const data=councilFixture();for(const list of [data.people,data.positions,data.appointments])for(const r of list)r.status='published';
  let visible=publicGovernance(data);
  assert.equal(visible.people[0].public_email,'');assert.equal(visible.appointments[0].email_override,'');
  assert.equal(visible.positions.length,2);assert.ok(!JSON.stringify(visible).includes('Private review note'));
  for(const list of Object.values(visible))for(const row of list)for(const field of ['status','reviewed','review_note','source_url'])assert.ok(!(field in row));
  data.appointments[0].show_email=true;visible=publicGovernance(data);
  assert.equal(visible.people[0].public_email,'alex@example.org');assert.equal(visible.appointments[0].email_override,'chair@example.org');
  data.appointments[0].status='draft';visible=publicGovernance(data);assert.equal(visible.people.length,0);assert.equal(visible.appointments.length,0);assert.equal(visible.positions.length,1);
  assert.throws(()=>validateGovernance({...councilFixture(),schema_version:1}),/schema version 2/);
  const bad=councilFixture();bad.appointments[0].term_end='2025-01';assert.throws(()=>validateGovernance(bad),/precede/);
});

test('council HTTP routes enforce auth, read/write/publish scopes, origin and server-owned identity',async t=>{
  let touches=0;const forbidden=new Proxy({},{get(){touches++;throw Error('Repository must not be touched');}});
  const body={data:councilFixture(),expected_revision:0};
  let call=await serve(t,forbidden,{authorize:undefined});assert.equal((await call(snapshotPath)).value.error.code,'AUTH_NOT_CONFIGURED');
  call=await serve(t,forbidden,{authorize:async()=>null});assert.equal((await call(snapshotPath)).status,401);
  call=await serve(t,forbidden,{authorize:async()=>({id:actorId,permissions:['content:write']})});assert.equal((await call(snapshotPath,'PUT',body)).status,403);
  call=await serve(t,forbidden,{authorize:async()=>({id:actorId,permissions:['content:read']})});assert.equal((await call(snapshotPath,'PUT',body)).status,403);assert.equal((await call(snapshotPath+'/publish','POST',{expected_revision:0})).status,403);
  call=await serve(t,forbidden,{authorize:async()=>({id:actorId,permissions:['content:read','content:write']})});assert.equal((await call(snapshotPath+'/publish','POST',{expected_revision:0})).status,403);
  call=await serve(t,forbidden);assert.equal((await call(snapshotPath,'PUT',body,{Origin:'https://other.example'})).status,403);
  assert.equal((await call(snapshotPath,'PUT',{...body,actor_id:'forged'})).status,400);
  assert.equal((await call(snapshotPath,'PUT',{...body,expected_revision:-1})).status,400);
  assert.equal((await call(snapshotPath,'DELETE',{})).status,405);
  assert.equal(touches,0);
});

test('council HTTP lifecycle serves only published membership and retains old public revision until publish',async t=>{
  const {repository}=await initialized(),call=await serve(t,repository);
  let r=await call(snapshotPath+'/reconcile','POST',{data:councilFixture(),expected_revision:0});assert.equal(r.status,200);let council=r.value.data;
  assert.equal((await call('/api/public/snapshot')).value.data.governance.people.length,0);
  r=await call(snapshotPath+'/publish','POST',{expected_revision:council.revision});assert.equal(r.status,200);council=r.value.data;
  assert.equal((await call('/api/public/snapshot')).value.data.governance.people[0].display_name,'Alex Example');
  council.people[0].display_name='Saved, not published';
  r=await call(snapshotPath,'PUT',{data:council,expected_revision:council.revision});assert.equal(r.status,200);
  assert.equal((await call(snapshotPath)).value.data.people[0].display_name,'Saved, not published');
  assert.equal((await call('/api/public/snapshot')).value.data.governance.people[0].display_name,'Alex Example');
  assert.equal((await call(snapshotPath,'PUT',{data:council,expected_revision:council.revision})).status,409);
});

test('council managed photo is private until opted in and published; hiding and archiving revoke public access',async t=>{
  const {repository}=await initialized(),call=await serve(t,repository);
  const bytes=await sharp({create:{width:40,height:40,channels:3,background:'#345764'}}).jpeg().toBuffer();
  const photo=await repository.savePhoto(await normalizePhoto('data:image/jpeg;base64,'+bytes.toString('base64')),{actorId});
  const source=councilFixture();source.people[0].image=photo.url;source.people[0].imageAlt='Alex in the garden';
  let council=await repository.reconcileCouncilDraft(source,options(0));
  assert.equal((await call(photo.url)).status,404);
  assert.equal((await call('/api/admin/photos/'+photo.id)).status,200);
  council=await repository.publishCouncil(options(council.revision));assert.equal((await call(photo.url)).status,404);
  assert.equal((await repository.readCouncilPublic()).people[0].image,'');
  council.appointments[0].show_photo=true;council=await repository.saveCouncilDraft(council,options(council.revision));assert.equal((await call(photo.url)).status,404);
  council=await repository.publishCouncil(options(council.revision));
  let r=await call(photo.url);assert.equal(r.status,200);assert.equal(r.headers.get('content-type'),'image/webp');
  assert.equal((await call(photo.url,'HEAD')).bytes.length,0);
  const bundled=await serve(t,repository,{env:{CONTENT_SOURCE:'bundled'}});assert.equal((await bundled(photo.url)).status,404);
  council.appointments[0].show_photo=false;council=await repository.saveCouncilDraft(council,options(council.revision));assert.equal((await call(photo.url)).status,200);
  council=await repository.publishCouncil(options(council.revision));assert.equal((await call(photo.url)).status,404);
  council.appointments[0].show_photo=true;council.appointments[0].status='archived';council=await repository.saveCouncilDraft(council,options(council.revision));
  await repository.publishCouncil(options(council.revision));assert.equal((await call(photo.url)).status,404);
  assert.equal((await call('/api/admin/photos/'+photo.id)).status,200);
});

test('missing managed council photo rejects without partial writes; HTTP errors stay redacted',async t=>{
  const {pool,repository}=await initialized(),source=councilFixture(),before=pool.inspect();source.people[0].image='/api/public/photos/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
  await assert.rejects(()=>repository.reconcileCouncilDraft(source,options(0)),e=>e.code==='PHOTO_NOT_FOUND');assert.deepEqual(pool.inspect(),before);
  const call=await serve(t,{readCouncilDraft:async()=>{throw Error('SECRET_DATABASE_PASSWORD');}});
  const r=await call(snapshotPath);assert.equal(r.status,503);assert.ok(!JSON.stringify(r.value).includes('SECRET_DATABASE_PASSWORD'));
});
