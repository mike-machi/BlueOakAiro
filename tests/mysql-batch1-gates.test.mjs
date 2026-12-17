// Offline behavioral tests only. All SQL calls go to in-memory fakes, never MySQL.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Readable } from 'node:stream';
import { createContentApi } from '../server/content-api.mjs';
import { createMysqlRepository } from '../server/mysql/repository.mjs';
import { markPublished, publicSnapshot, validateRecord } from '../server/content-model.mjs';
import { fakeMysqlPool, fixture } from './helpers/fake-mysql.mjs';
const origin='https://school.example.test';
const actor={id:'test-only-account',permissions:['content:read','content:write','content:publish']};
const imageId='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const imagePath='/api/public/photos/'+imageId;
const council='/api/admin/governance/snapshot';
const options=revision=>({expectedRevision:revision,actorId:actor.id});
function forbidden(){let touches=0;return {repository:new Proxy({},{get(){touches++;throw Error('Unexpected repository access');}}),count:()=>touches};}
function makeApi({env={},...rest}={}){return createContentApi({env:{APP_ORIGIN:origin,CONTENT_SOURCE:'mysql',...env},authorize:async()=>actor,logger:{error(){}},...rest});}
async function call(api,path,method='GET',body,headers={}){
 const bytes=body===undefined?null:Buffer.from(typeof body==='string'?body:JSON.stringify(body));
 const req=Readable.from(bytes?[bytes]:[]);
 Object.assign(req,{method,url:path,socket:{remoteAddress:'127.0.0.1'},headers:{origin,...(bytes?{'content-type':'application/json','content-length':String(bytes.length)}:{}),...headers}});
 const result={};
 const res={writeHead(status,headers){result.status=status;result.headers=headers;this.headersSent=true;},end(value){result.bytes=Buffer.isBuffer(value)?value:Buffer.from(value||'');if(result.headers?.['Content-Type']?.includes('application/json'))result.body=JSON.parse(result.bytes);}};
 assert.equal(await api(req,res,new URL(path,origin).pathname),true);return result;
}
async function initialized(env={}){
 const pool=fakeMysqlPool(),repo=createMysqlRepository(env,pool),source=fixture();source.meetings=[];
 let data=await repo.importSnapshot(source,options(0));data=await repo.publish(options(data.revision));
 return {pool,repo,data};
}

test('status retains GoDaddy database_configured and adds only explicit false feature flags',async()=>{
 const guard=forbidden(),api=makeApi({repository:guard.repository});const r=await call(api,'/api/content-status');
 assert.deepEqual(r.body,{source:'mysql',authentication_configured:true,uploads_enabled:false,database_configured:false,photo_uploads_enabled:false,council_membership_enabled:false,public_councils_enabled:false,staff_content_enabled:false,announcements_content_enabled:false,public_staff_enabled:false,public_announcements_enabled:false});assert.equal(guard.count(),0);
});
test('status uses the injected configuration, requires all DB fields, and never exposes values',async()=>{
 const env={DB_HOST:'synthetic.invalid',DB_PORT:'3306',DB_NAME:'synthetic',DB_USER:'synthetic',DB_PASSWORD:'synthetic-test-only'};
 const r=await call(makeApi({env}),'/api/content-status');assert.equal(r.body.database_configured,true);assert.ok(!JSON.stringify(r.body).includes('synthetic'));
 delete env.DB_PORT;assert.equal((await call(makeApi({env}),'/api/content-status')).body.database_configured,false);
});
test('absent, false, truthy non-string and non-exact feature settings all remain off',async()=>{
 for(const value of [undefined,'false',false,true,'TRUE','1',' true ']){
  const guard=forbidden(),api=makeApi({env:{COUNCIL_MEMBERSHIP_ENABLED:value,PHOTO_UPLOADS_ENABLED:value},repository:guard.repository});
  const status=await call(api,'/api/content-status');assert.equal(status.body.council_membership_enabled,false);assert.equal(status.body.photo_uploads_enabled,false);
  assert.equal((await call(api,council)).body.error.code,'COUNCIL_MEMBERSHIP_DISABLED');
  assert.equal((await call(api,'/api/admin/photos','POST',{})).body.error.code,'PHOTO_UPLOADS_DISABLED');assert.equal(guard.count(),0);
 }
});
test('all disabled council reads, writes, reconcile, publish and deletion attempts stop before repository access',async()=>{
 const guard=forbidden(),api=makeApi({repository:guard.repository});
 for(const [path,method] of [[council,'GET'],[council,'PUT'],[council+'/reconcile','POST'],[council+'/publish','POST'],[council,'DELETE']]){
  const r=await call(api,path,method,method==='GET'?undefined:{});assert.equal(r.status,503);assert.equal(r.body.error.code,'COUNCIL_MEMBERSHIP_DISABLED');
 }
 assert.equal(guard.count(),0);
});
test('disabled photo upload, private GET/HEAD and delete stop before storage or decoding',async()=>{
 const guard=forbidden(),api=makeApi({repository:guard.repository});
 for(const [path,method] of [['/api/admin/photos','POST'],['/api/admin/photos/'+imageId,'GET'],['/api/admin/photos/'+imageId,'HEAD'],['/api/admin/photos/'+imageId,'DELETE']]){
  const r=await call(api,path,method,method==='POST'?{data_url:'not-an-image'}:undefined);assert.equal(r.status,503);assert.equal(r.body.error.code,'PHOTO_UPLOADS_DISABLED');
 }
 assert.equal(guard.count(),0);
});
test('disabled public photo GET/HEAD return not-found without reading any content or asset table',async()=>{
 const guard=forbidden(),api=makeApi({env:{COUNCIL_MEMBERSHIP_ENABLED:'true'},repository:guard.repository});
 for(const method of ['GET','HEAD'])assert.equal((await call(api,imagePath,method)).status,404);
 assert.equal(guard.count(),0);
});
test('missing authentication stays locked even when both feature flags are true',async()=>{
 const guard=forbidden(),api=makeApi({env:{COUNCIL_MEMBERSHIP_ENABLED:'true',PHOTO_UPLOADS_ENABLED:'true'},repository:guard.repository,authorize:undefined});
 for(const path of [council,'/api/admin/photos/'+imageId])assert.equal((await call(api,path)).body.error.code,'AUTH_NOT_CONFIGURED');
 const status=(await call(api,'/api/content-status')).body;assert.equal(status.authentication_configured,false);assert.equal(status.photo_uploads_enabled,false);assert.equal(status.council_membership_enabled,false);assert.equal(guard.count(),0);
});
test('sign-in, role and origin checks precede disabled feature responses and cannot be bypassed',async()=>{
 const guard=forbidden();
 assert.equal((await call(makeApi({repository:guard.repository,authorize:async()=>null}),council)).status,401);
 assert.equal((await call(makeApi({repository:guard.repository,authorize:async()=>({id:'reader',permissions:['content:read']})}),council,'PUT',{})).status,403);
 const api=makeApi({repository:guard.repository});
 assert.equal((await call(api,council,'PUT',{}, {origin:'https://other.example.test'})).body.error.code,'ORIGIN_FORBIDDEN');
 assert.equal((await call(api,'/api/admin/photos','POST',{}, {'sec-fetch-site':'cross-site'})).status,403);assert.equal(guard.count(),0);
});
test('disabled council leaves the public staff/news/meeting DTO unchanged and does not inspect council methods',async()=>{
 const data=markPublished(fixture());let reads=0;
 const repository=new Proxy({readPublic:async()=>{reads++;return data;}},{get(target,key){if(key==='readPublic')return target[key];throw Error('Council/photo tables are absent');}});
 const r=await call(makeApi({repository}),'/api/public/snapshot');assert.equal(r.status,200);assert.deepEqual(r.body,{data:publicSnapshot(data)});assert.equal(reads,1);assert.ok(!('governance' in r.body.data));
});
test('bundled public mode never touches the repository, even with feature flags enabled',async()=>{
 const guard=forbidden(),api=makeApi({env:{CONTENT_SOURCE:'bundled',COUNCIL_MEMBERSHIP_ENABLED:'true',PHOTO_UPLOADS_ENABLED:'true'},repository:guard.repository});
 assert.equal((await call(api,'/api/public/snapshot')).body.error.code,'CONTENT_SOURCE_BUNDLED');assert.equal((await call(api,imagePath)).status,404);assert.equal(guard.count(),0);
});
test('enabled photo lookup with councils off never falls through to council tables',async()=>{
 let contentReads=0;const repository=new Proxy({readPublic:async()=>{contentReads++;return markPublished(fixture());}},{get(target,key){if(key==='readPublic')return target[key];throw Error('No council or asset lookup is permitted');}});
 const r=await call(makeApi({env:{PHOTO_UPLOADS_ENABLED:'true'},repository}),imagePath);assert.equal(r.status,404);assert.equal(contentReads,1);
});
test('repository construction and disabled new methods never acquire a pool connection',async()=>{
 let connections=0;const pool={getConnection(){connections++;throw Error('No connection allowed');}};
 const repo=createMysqlRepository({},pool);assert.equal(connections,0);
 for(const name of ['readCouncilDraft','readCouncilPublic','saveCouncilDraft','reconcileCouncilDraft','publishCouncil'])await assert.rejects(()=>repo[name](),e=>e.code==='COUNCIL_MEMBERSHIP_DISABLED');
 await assert.rejects(()=>repo.savePhoto({}, {actorId:actor.id}),e=>e.code==='PHOTO_UPLOADS_DISABLED');await assert.rejects(()=>repo.getPhoto(imageId),e=>e.code==='PHOTO_UPLOADS_DISABLED');assert.equal(connections,0);
});
test('legacy import/save/review-free publication use no photo or governance SQL while flags are off',async()=>{
 const {pool,repo,data}=await initialized();data.staff[0].name='Synthetic edited name';data.staff[0].imageAlt='A synthetic staff portrait';
 const saved=await repo.saveDraft(data,options(data.revision));await repo.publish(options(saved.revision));
 assert.equal(publicSnapshot(await repo.readPublic()).staff[0].imageAlt,'A synthetic staff portrait');
 assert.ok(pool.queries.every(q=>!/(photo_assets|governance_)/.test(q.sql)));
});
test('new managed photo references are refused while storage is disabled, with no photo query or partial save',async()=>{
 const {pool,repo,data}=await initialized(),before=pool.inspect();data.staff[0].image=imagePath;
 await assert.rejects(()=>repo.saveDraft(data,options(data.revision)),e=>e.code==='PHOTO_UPLOADS_DISABLED');
 assert.deepEqual(pool.inspect(),before);assert.ok(pool.queries.every(q=>!/(photo_assets|governance_)/.test(q.sql)));
});
test('ordinary metadata still has a 1 MiB limit when photo uploads are enabled',async()=>{
 const guard=forbidden(),api=makeApi({env:{PHOTO_UPLOADS_ENABLED:'true'},repository:guard.repository});
 const r=await call(api,'/api/admin/snapshot','PUT',{data:{extra:'x'.repeat(1024*1024)},expected_revision:0});assert.equal(r.status,413);assert.equal(guard.count(),0);
});
test('only photo POST receives the larger body allowance; invalid image data still cannot touch storage',async()=>{
 const guard=forbidden(),api=makeApi({env:{PHOTO_UPLOADS_ENABLED:'true'},repository:guard.repository});
 const r=await call(api,'/api/admin/photos','POST',{data_url:'x'.repeat(1100*1024)});assert.equal(r.status,400);assert.equal(r.body.error.code,'INVALID_PHOTO');assert.equal(guard.count(),0);
});
test('council mutation rejects forged identity fields and missing revisions before any repository access',async()=>{
 const guard=forbidden(),api=makeApi({env:{COUNCIL_MEMBERSHIP_ENABLED:'true'},repository:guard.repository});
 for(const body of [{data:{},expected_revision:0,actor_id:'forged'},{data:{},expected_revision:-1},{data:{}}])assert.equal((await call(api,council,'PUT',body)).status,400);
 assert.equal(guard.count(),0);
});
test('GoDaddy document uploads remain unavailable; new features do not unlock document storage',async()=>{
 const guard=forbidden(),api=makeApi({env:{COUNCIL_MEMBERSHIP_ENABLED:'true',PHOTO_UPLOADS_ENABLED:'true'},repository:guard.repository});
 const r=await call(api,'/api/admin/uploads','POST',{});assert.equal(r.status,503);assert.equal(r.body.error.code,'STORAGE_NOT_CONFIGURED');assert.equal(guard.count(),0);
});
test('optional imageAlt remains optional, trimmed, length-limited and safe for legacy staff',()=>{
 const staff=fixture().staff[0];assert.ok(!('imageAlt' in validateRecord('staff',staff)));assert.equal(validateRecord('staff',{...staff,imageAlt:'  Staff portrait  '}).imageAlt,'Staff portrait');
 assert.throws(()=>validateRecord('staff',{...staff,imageAlt:'x'.repeat(301)}));assert.throws(()=>validateRecord('staff',{...staff,imageAlt:'bad\u0001text'}));
});
