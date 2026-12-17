import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createContentApi } from '../server/content-api.mjs';
import { createMysqlRepository } from '../server/mysql/repository.mjs';
import { fakeMysqlPool, fixture } from './helpers/fake-mysql.mjs';
import { markPublished, validateSnapshot } from '../server/content-model.mjs';
const origin='https://school.example.org';
const full=async()=>({id:'verified-test-identity',permissions:['content:read','content:write','content:publish']});
async function serve(t,options={}){
  const api=createContentApi({env:{CONTENT_SOURCE:'bundled',APP_ORIGIN:origin},logger:{error(){}},...options});
  const server=createServer((req,res)=>{api(req,res,new URL(req.url,'http://local').pathname).then(done=>{if(!done){res.statusCode=404;res.end();}});});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(async()=>{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));});
  const base=`http://127.0.0.1:${server.address().port}`;
  return async(path,method='GET',body,headers={})=>{
    const response=await fetch(base+path,{method,headers:{...(body===undefined?{}:{'Content-Type':'application/json',Origin:origin}),...headers},...(body===undefined?{}:{body:typeof body==='string'?body:JSON.stringify(body)})});
    const value=await response.json();return {response,value};
  };
}
test('bundled status and locked private routes make no repository calls',async t=>{
  const repository=new Proxy({},{get(){throw Error('A disconnected API must not touch MySQL');}}),call=await serve(t,{repository});
  const status=await call('/api/content-status');assert.deepEqual(status.value,{source:'bundled',authentication_configured:false,uploads_enabled:false,database_configured:false,photo_uploads_enabled:false,council_membership_enabled:false,public_councils_enabled:false,staff_content_enabled:false,announcements_content_enabled:false,public_staff_enabled:false,public_announcements_enabled:false});assert.equal(status.response.headers.get('cache-control'),'no-store');
  for(const path of ['/api/admin/snapshot','/api/admin/staff','/api/admin/uploads']){const r=await call(path);assert.equal(r.response.status,503);assert.equal(r.value.error.code,'AUTH_NOT_CONFIGURED');}
  const pub=await call('/api/public/snapshot');assert.equal(pub.value.error.code,'CONTENT_SOURCE_BUNDLED');
});
test('environment booleans and forged headers never unlock default authentication',async t=>{
  const call=await serve(t,{env:{AUTH_ENABLED:'true',ADMIN_ENABLED:'true',APP_ORIGIN:origin}});const r=await call('/api/admin/snapshot','GET',undefined,{'X-User':'admin',Authorization:'Bearer not-an-authentication-service'});assert.equal(r.value.error.code,'AUTH_NOT_CONFIGURED');
});
test('verified identity and role permissions are enforced on private reads and writes',async t=>{
  let call=await serve(t,{authorize:async()=>null});assert.equal((await call('/api/admin/snapshot')).response.status,401);
  call=await serve(t,{authorize:async()=>({id:'test',permissions:[]})});assert.equal((await call('/api/admin/snapshot')).response.status,403);
  call=await serve(t,{authorize:async()=>({id:'test',permissions:['content:write']})});assert.equal((await call('/api/admin/snapshot','PUT',{data:{},expected_revision:0})).response.status,403);
  call=await serve(t,{authorize:async()=>({id:'test',permissions:['content:read']})});assert.equal((await call('/api/admin/snapshot','PUT',{data:{},expected_revision:0})).response.status,403);
});
test('origin, encoding, malformed JSON, payload limit and unknown fields are rejected before writes',async t=>{
  let calls=0;const call=await serve(t,{authorize:full,repository:{saveDraft(){calls++;}}});
  assert.equal((await call('/api/admin/snapshot','PUT',{}, {Origin:'https://evil.example'})).response.status,403);
  assert.equal((await call('/api/admin/snapshot','PUT',{}, {'Content-Type':'text/plain'})).response.status,415);
  assert.equal((await call('/api/admin/snapshot','PUT',{}, {'Content-Encoding':'gzip'})).response.status,415);
  assert.equal((await call('/api/admin/snapshot','PUT','{')).response.status,400);
  assert.equal((await call('/api/admin/snapshot','PUT',{actor_id:'client',expected_revision:0,data:{}})).response.status,400);
  assert.equal((await call('/api/admin/snapshot','PUT',{expected_revision:0,data:{blob:'x'.repeat(1024*1024)}})).response.status,413);
  assert.equal(calls,0);
});
test('API draft flow, revision conflict and atomic publication work through real HTTP',async t=>{
  const pool=fakeMysqlPool(),repository=createMysqlRepository({},pool);let draft=await repository.importSnapshot(fixture(),{actorId:'operator-test'});
  const call=await serve(t,{authorize:full,repository});let r=await call('/api/admin/snapshot');assert.equal(r.value.data.revision,1);
  const payload=structuredClone(draft);payload.staff[0].name='Saved over HTTP';r=await call('/api/admin/snapshot','PUT',{data:payload,expected_revision:1});assert.equal(r.response.status,200);draft=r.value.data;
  r=await call('/api/admin/snapshot','PUT',{data:payload,expected_revision:1});assert.equal(r.response.status,409);
  r=await call('/api/admin/snapshot/publish','POST',{expected_revision:draft.revision});assert.equal(r.value.error.code,'DOCUMENT_REVIEW_REQUIRED');
  for(const d of draft.meetings[0].documents){r=await call(`/api/admin/documents/${d.id}/review-link`,'POST',{url:d.url,expected_revision:draft.revision});assert.equal(r.response.status,200);draft=r.value.data;}
  r=await call('/api/admin/snapshot/publish','POST',{expected_revision:draft.revision});assert.equal(r.response.status,200);assert.equal(r.value.data.staff[0].status,'published');
  const publicCall=await serve(t,{env:{CONTENT_SOURCE:'mysql'},repository});r=await publicCall('/api/public/snapshot');assert.equal(r.response.status,200);assert.equal(r.value.data.staff[0].name,'Saved over HTTP');assert.equal(r.value.data.meetings[0].documents.length,2);
});
test('collection pagination is bounded and single-record publish cannot accidentally publish all',async t=>{
  const repository=createMysqlRepository({},fakeMysqlPool());
  const data=await repository.importSnapshot(fixture(),{actorId:'test-operator'});
  const call=await serve(t,{authorize:full,repository});
  let r=await call('/api/admin/staff?limit=0');assert.equal(r.response.status,400);r=await call('/api/admin/staff?limit=501');assert.equal(r.response.status,400);
  r=await call('/api/admin/staff?limit=1');assert.equal(r.value.data.length,1);assert.equal(r.value.revision,data.revision);
  r=await call(`/api/admin/staff/${data.staff[0].id}/publish`,'POST',{expected_revision:data.revision});assert.equal(r.value.error.code,'WORKSPACE_PUBLICATION_REQUIRED');
});
test('MySQL outages return redacted JSON and never return bundled/private data',async t=>{
  const logs=[],call=await serve(t,{env:{CONTENT_SOURCE:'mysql'},repository:{readPublic:async()=>{throw Object.assign(new Error('PASSWORD_AND_SQL_MUST_NOT_LEAK'),{code:'ER_TEST_FAILURE'});}},logger:{error:(...args)=>logs.push(args)}});
  const r=await call('/api/public/snapshot');assert.equal(r.response.status,503);assert.equal(r.value.error.code,'CONTENT_UNAVAILABLE');assert.ok(!JSON.stringify(r.value).includes('PASSWORD'));assert.ok(!JSON.stringify(logs).includes('PASSWORD'));
});
test('unknown API routes return JSON, and file transfer endpoints stay unavailable',async t=>{
  const call=await serve(t,{authorize:full});let r=await call('/api/unknown');assert.equal(r.response.status,404);assert.equal(r.value.error.code,'NOT_FOUND');
  r=await call('/api/admin/uploads','POST',{});assert.equal(r.response.status,503);assert.equal(r.value.error.code,'STORAGE_NOT_CONFIGURED');
  r=await call('/api/content-status','POST',{});assert.equal(r.response.status,405);
});
