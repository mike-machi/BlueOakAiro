// Socket-free tests: real frontend modules + Batch 1 API, synthetic actors and fake SQL only.
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Readable} from 'node:stream';
import net from 'node:net';
import {syncBuiltinESMExports} from 'node:module';
import {loadAdminModule} from './helpers/load-admin-typescript.mjs';
import {createContentApi} from '../server/content-api.mjs';
import {createMysqlRepository} from '../server/mysql/repository.mjs';
import {validateGovernance} from '../server/governance-model.mjs';
import {fakeMysqlPool} from './helpers/fake-mysql-batch1.mjs';
// Fail, rather than skip, if any dependency tries to open a port.
const originalListen=net.Server.prototype.listen;
net.Server.prototype.listen=function(){throw new Error('BATCH2_TESTS_MUST_NOT_LISTEN');};syncBuiltinESMExports();
after(()=>{net.Server.prototype.listen=originalListen;syncBuiltinESMExports();});
const model=await loadAdminModule('src/data/governance-membership.ts');
const work=await loadAdminModule('src/admin/data/council-workspace.ts');
const roles=await loadAdminModule('src/admin/data/council-role-editor.ts');
const photos=await loadAdminModule('src/lib/photos.ts');
const client=await loadAdminModule('src/lib/content-api.ts');
const on={source:'bundled',authentication_configured:true,uploads_enabled:false,council_membership_enabled:true,photo_uploads_enabled:true};
const initial=()=>({data:model.emptyGovernance(),revision:null,dirty:false});
const snapshot=(revision=1)=>({schema_version:2,revision,...model.emptyGovernance()});
const idFactory=()=>{let i=0;return()=>'local-test-'+(++i);};
function populated(){const id=idFactory(),data=model.emptyGovernance(),draft=roles.createCouncilRole(data,'bocc',id);draft.position.role='Chair';draft.person.display_name='Alex Example';return roles.saveCouncilRole(data,draft,id);}
const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
async function transport(api,path,method='GET',body){
 const bytes=body===undefined?null:Buffer.from(JSON.stringify(body));
 const req=Readable.from(bytes?[bytes]:[]);
 Object.assign(req,{method,url:path,socket:{remoteAddress:'127.0.0.1'},headers:{origin:'https://school.example.test',...(bytes?{'content-type':'application/json','content-length':String(bytes.length)}:{})}});
 const result={};const res={writeHead(status,headers){result.status=status;result.headers=headers;this.headersSent=true;},end(value){result.body=JSON.parse(Buffer.from(value||'').toString());}};
 assert.equal(await api(req,res,path),true);
 if(result.status>=400)throw new client.ContentApiError(result.body.error.code,result.body.error.message,result.status);
 return result.body;
}
function fakeService(flags={COUNCIL_MEMBERSHIP_ENABLED:'true',PHOTO_UPLOADS_ENABLED:'true'},permissions=['content:read','content:write','content:publish']){
 const pool=fakeMysqlPool(),repo=createMysqlRepository(flags,pool);
 const api=createContentApi({env:{CONTENT_SOURCE:'mysql',APP_ORIGIN:'https://school.example.test',...flags},repository:repo,authorize:async()=>({id:'synthetic-batch2-actor',permissions}),logger:{error(){}}});
 return {pool,repo,request:(...args)=>transport(api,...args)};
}
test('Batch 2 tests cannot open network listeners',()=>assert.throws(()=>net.createServer().listen(0),/BATCH2_TESTS_MUST_NOT_LISTEN/));
test('admin model is empty and has no seed or proposed contacts',()=>{assert.deepEqual(model.emptyGovernance(),{people:[],positions:[],appointments:[]});assert.equal('createGovernanceSeed' in model,false);assert.equal('bundledGovernance' in model,false);assert.ok(!read('src/data/governance-membership.ts').includes('proposedEmails'));});
for(const status of [null,{}, {...on,authentication_configured:false}, {...on,council_membership_enabled:false}, {...on,council_membership_enabled:'true'}, {...on,council_membership_enabled:undefined}]){
 test('council access fails closed: '+JSON.stringify(status),async()=>{let calls=0;assert.equal(work.councilAccess(status),false);await assert.rejects(()=>work.requestCouncil('load',initial(),status,async()=>{calls++;}),/disabled|unavailable/);assert.equal(calls,0);});
}
test('load is an explicit GET with no seed/payload',async()=>{const calls=[];const out=await work.requestCouncil('load',initial(),on,async(...args)=>{calls.push(args);return{data:snapshot(0)};});assert.deepEqual(calls,[['/api/admin/governance/snapshot','GET',undefined]]);assert.equal(out.revision,0);});
test('dirty reload requires explicit discard confirmation',async()=>{const state={...initial(),dirty:true};let calls=0;await assert.rejects(()=>work.requestCouncil('load',state,on,async()=>{calls++;}),/confirm/);assert.equal(calls,0);await work.requestCouncil('load',state,on,async()=>({data:snapshot()}),true);});
for(const op of ['save','publish'])test(op+' requires a loaded revision',async()=>{await assert.rejects(()=>work.requestCouncil(op,initial(),on,async()=>{throw Error('must not request');}),/Load saved/);});
test('first manual draft save uses reconcile with revision zero, no actor field',async()=>{const state={data:populated(),revision:0,dirty:true};const calls=[];await work.requestCouncil('save',state,on,async(...args)=>{calls.push(args);return{data:{...state.data,schema_version:2,revision:1}};});assert.equal(calls[0][0],'/api/admin/governance/snapshot/reconcile');assert.equal(calls[0][1],'POST');assert.deepEqual(Object.keys(calls[0][2]).sort(),['data','expected_revision']);assert.equal(calls[0][2].expected_revision,0);assert.equal(calls[0][2].data.schema_version,2);});
test('later draft saves use PUT and the loaded revision',async()=>{let args;await work.requestCouncil('save',{data:populated(),revision:7,dirty:true},on,async(...x)=>{args=x;return{data:snapshot(8)};});assert.equal(args[0],'/api/admin/governance/snapshot');assert.equal(args[1],'PUT');assert.equal(args[2].expected_revision,7);});
test('publication refuses dirty session drafts',async()=>{await assert.rejects(()=>work.requestCouncil('publish',{data:populated(),revision:1,dirty:true},on,async()=>{throw Error('must not request');}),/Save council/);});
test('publication posts only the saved expected revision',async()=>{let args;await work.requestCouncil('publish',{data:populated(),revision:5,dirty:false},on,async(...x)=>{args=x;return{data:snapshot(6)};});assert.deepEqual(args,['/api/admin/governance/snapshot/publish','POST',{expected_revision:5}]);});
for(const bad of [null,{}, {...snapshot(),schema_version:1},{...snapshot(),revision:-1},{...snapshot(),people:null},{...snapshot(),people:[null]}])test('malformed snapshots are rejected: '+JSON.stringify(bad),()=>assert.throws(()=>work.assertCouncilSnapshot(bad),/Invalid|malformed/));
test('canonical snapshots are cloned and duplicate identities rejected',()=>{const s={schema_version:2,revision:1,...populated()};const out=work.assertCouncilSnapshot(s);out.people[0].display_name='Changed clone';assert.notEqual(out.people[0].display_name,s.people[0].display_name);s.people.push(s.people[0]);assert.throws(()=>work.assertCouncilSnapshot(s),/duplicated/);});
test('missing membership references are rejected',()=>{const s={schema_version:2,revision:1,...populated()};s.people=[];assert.throws(()=>work.assertCouncilSnapshot(s),/references/);});
test('revision conflicts preserve caller state and error identity',async()=>{const state={data:populated(),revision:1,dirty:true},before=structuredClone(state),error=new client.ContentApiError('REVISION_CONFLICT','Other administrator saved first.',409);await assert.rejects(()=>work.requestCouncil('save',state,on,async()=>{throw error;}),e=>e===error);assert.deepEqual(state,before);});
test('initial load/save/publish lifecycle works through real Batch 1 API with fake SQL and no sockets',async()=>{const service=fakeService();let current=await work.requestCouncil('load',initial(),on,service.request);assert.equal(current.revision,0);current=await work.requestCouncil('save',{data:populated(),revision:current.revision,dirty:true},on,service.request);assert.equal(current.revision,1);assert.equal((await service.repo.readCouncilPublic()).people.length,0);current=await work.requestCouncil('publish',{data:current,revision:current.revision,dirty:false},on,service.request);assert.equal(current.revision,2);assert.equal((await service.repo.readCouncilPublic()).people[0].display_name,'Alex Example');assert.equal(service.pool.inspect().state.revision,0);});
test('real API permission errors propagate without changing edits',async()=>{const {request}=fakeService(undefined,[]),state={data:populated(),revision:0,dirty:true},before=structuredClone(state);await assert.rejects(()=>work.requestCouncil('save',state,on,request),e=>e.status===403);assert.deepEqual(state,before);});
test('disabled real API does not touch governance tables even if stale frontend status says enabled',async()=>{const {request,pool}=fakeService({COUNCIL_MEMBERSHIP_ENABLED:'false',PHOTO_UPLOADS_ENABLED:'false'});await assert.rejects(()=>work.requestCouncil('load',initial(),on,request),e=>e.code==='COUNCIL_MEMBERSHIP_DISABLED');assert.equal(pool.queries.length,0);});
test('role create/edit/vacancy/restore validates against the server model',()=>{const id=idFactory(),data=populated();validateGovernance(data);let draft=roles.editCouncilRole(data,data.positions[0].id,id);draft.vacant=true;let next=roles.saveCouncilRole(data,draft,id);assert.equal(next.appointments[0].status,'archived');validateGovernance(next);next=roles.toggleCouncilRoleArchive(next,next.positions[0].id);assert.equal(next.positions[0].status,'archived');next=roles.toggleCouncilRoleArchive(next,next.positions[0].id);assert.equal(next.positions[0].status,'draft');assert.equal(next.appointments[0].status,'archived');validateGovernance(next);});
test('member replacement preserves outgoing history',()=>{const id=idFactory(),data=populated();const draft=roles.replaceCouncilMember(roles.editCouncilRole(data,data.positions[0].id,id),id);draft.person.display_name='Taylor Example';const next=roles.saveCouncilRole(data,draft,id);assert.equal(next.appointments.filter(a=>a.status!=='archived').length,1);assert.equal(next.appointments.filter(a=>a.status==='archived').length,1);validateGovernance(next);});
test('member counts use active loaded identities, not position or seed counts',()=>{assert.equal(work.councilDraftCount(model.emptyGovernance()),0);const data=populated();assert.equal(work.councilDraftCount(data),1);data.appointments[0].status='archived';assert.equal(work.councilDraftCount(data),0);});
test('photo selection validates type and bounded original size',()=>{for(const f of [{type:'image/svg+xml',size:10},{type:'image/gif',size:10},{type:'image/jpeg',size:0},{type:'image/png',size:photos.MAX_PHOTO_FILE_BYTES+1}])assert.throws(()=>photos.validatePhotoFile(f));photos.validatePhotoFile({type:'image/webp',size:100});});
test('private preview rewriting is restricted to managed photo paths',()=>{assert.equal(photos.adminPhotoSource('/api/public/photos/test-id'),'/api/admin/photos/test-id');assert.equal(photos.adminPhotoSource('/images/staff/existing.jpg'),'/images/staff/existing.jpg');});
test('content transport keeps same-origin credentials and server errors',async()=>{const original=globalThis.fetch;let options;try{globalThis.fetch=async(path,opts)=>{options=opts;return new Response(JSON.stringify({error:{code:'REVISION_CONFLICT',message:'Conflict'}}),{status:409,headers:{'Content-Type':'application/json'}});};await assert.rejects(()=>client.contentRequest('/api/admin/governance/snapshot','PUT',{expected_revision:1}),e=>e.code==='REVISION_CONFLICT'&&e.status===409);assert.equal(options.credentials,'same-origin');assert.equal(options.cache,'no-store');assert.equal(options.headers['Content-Type'],'application/json');}finally{globalThis.fetch=original;}});
test('existing auth CSRF headers and cookie behavior are retained',async()=>{const original=globalThis.fetch,calls=[];try{globalThis.fetch=async(path,opts)=>{calls.push({path,opts});return new Response(JSON.stringify(path.endsWith('/me')?{authenticated:true,email:'admin@example.test'}:{ok:true}),{headers:{'Content-Type':'application/json'}});};assert.equal((await client.getSession()).authenticated,true);await client.login('admin@example.test','synthetic-test-only');await client.logout();assert.deepEqual(calls.map(c=>c.path),['/api/auth/me','/api/auth/login','/api/auth/logout']);for(const c of calls){assert.equal(c.opts.credentials,'same-origin');assert.equal(c.opts.headers['X-Requested-With'],'XMLHttpRequest');}}finally{globalThis.fetch=original;}});
test('new routes remain inside the existing protected admin subtree',()=>{const s=read('src/App.tsx');assert.ok(s.indexOf('path="councils"')>s.indexOf('<AdminAuthGuard />'));assert.ok(s.indexOf('path="setup"')>s.indexOf('<AdminAuthGuard />'));assert.match(s,/path="\/admin\/login" element={<LoginPage/);});
test('providers have no sandbox DB, alternate auth, seed, auto reconcile or automatic council fetch',()=>{const p=read('src/admin/data/CouncilProvider.tsx');assert.doesNotMatch(p,/sandbox|pglite|AdminSession|createGovernanceSeed/i);assert.equal((p.match(/requestCouncil\(/g)||[]).length,1);assert.doesNotMatch(p,/useEffect\(\(\)=>\{(?:(?!\},\[).)*requestCouncil/s);});
test('setup exports honest session-only backup metadata without installers or imports',()=>{const s=read('src/admin/pages/SetupPage.tsx');assert.match(s,/getPreviewSnapshot\(\)/);assert.match(s,/loaded:council.revision!==null/);assert.match(s,/Photo bytes, credentials, accounts, sessions and audit logs are not included/);assert.doesNotMatch(s,/sandbox|mysql:migrate|TEMP_ADMIN|createGovernanceSeed|readFileSync/);});
