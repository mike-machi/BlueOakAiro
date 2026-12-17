import test,{before,after} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'vite';
import {fixture} from './helpers/fake-mysql.mjs';
let vite,live;
before(async()=>{vite=await createServer({configFile:false,esbuild:{jsx:'automatic'},server:{middlewareMode:true},optimizeDeps:{noDiscovery:true,entries:[],include:[]},appType:'custom',logLevel:'error'});live=await vite.ssrLoadModule('/src/admin/data/section-live.ts');});
after(async()=>{await vite?.close();});
const seed=()=>{const f=fixture();return {staff:f.staff,categories:f.categories,announcements:f.announcements};};
test('Staff client sends only selected person, never unrelated announcements or unchanged people',()=>{
 const before=seed();before.staff.push({...before.staff[0],id:'second',name:'Second person'});const after=structuredClone(before);after.staff[0].name='Reviewed name';after.announcements[0].title='Not in scope';
 const changes=live.buildSectionChanges('staff',before,after);assert.deepEqual(Object.keys(changes),['staff']);assert.equal(changes.staff.length,1);assert.equal(changes.staff[0].id,before.staff[0].id);
 changes.staff[0].name='Mutated delta';assert.equal(before.staff[0].name,'Jane Example');assert.equal(after.staff[0].name,'Reviewed name');
});
test('announcement pin/archive delta and category ordering delta stay section-scoped',()=>{
 const before=seed(),after=structuredClone(before);after.announcements[0].pinned=false;after.announcements[0].status='archived';after.categories[0].name='Reviewed category';
 assert.deepEqual(Object.keys(live.buildSectionChanges('announcements',before,after)),['announcements']);assert.deepEqual(Object.keys(live.buildSectionChanges('staff',before,after)),['categories']);
});
test('explicit first-time update includes reviewed initial section content, and deletion is refused',()=>{
 const data=seed();assert.deepEqual(Object.keys(live.buildSectionChanges('staff',data,data,true)),['categories','staff']);assert.deepEqual(Object.keys(live.buildSectionChanges('announcements',data,data,true)),['announcements']);
 const removed=structuredClone(data);removed.staff=[];assert.throws(()=>live.buildSectionChanges('staff',data,removed),/Permanent deletion/);
 assert.deepEqual(live.buildSectionChanges('staff',data,data),{});
});
test('Save & Update makes exactly one scoped POST, not PUT followed by publish',async()=>{
 const calls=[],data=seed(),changes={staff:[data.staff[0]]};
 const request=async(...args)=>{calls.push(args);return {data:{staff:data.staff,categories:data.categories,revision:9}};};
 const next=await live.requestSectionUpdate('staff',changes,7,true,request);
 assert.equal(next.revision,9);assert.equal(calls.length,1);assert.deepEqual(calls[0],['/api/admin/sections/staff/snapshot/update-live','POST',{changes,expected_revision:7}]);
});
test('disabled public delivery and unloaded/invalid revisions send no request',async()=>{
 let calls=0;const request=async()=>{calls++;throw Error('must not send');};
 await assert.rejects(()=>live.requestSectionUpdate('staff',{},0,false,request),/Public delivery is disabled/);
 for(const revision of [null,-1,0.5])await assert.rejects(()=>live.requestSectionUpdate('announcements',{},revision,true,request),/Load the current section/);
 assert.equal(calls,0);
});
test('conflicts/network failures and malformed/non-advanced responses do not trigger publication retries',async()=>{
 const changes={announcements:seed().announcements};let calls=0;
 await assert.rejects(()=>live.requestSectionUpdate('announcements',changes,4,true,async()=>{calls++;throw Error('revision conflict');}),/revision conflict/);assert.equal(calls,1);
 for(const data of [null,{revision:4,announcements:[]},{revision:6},{revision:6,announcements:[null]}])await assert.rejects(()=>live.requestSectionUpdate('announcements',changes,4,true,async()=>({data})),/invalid data/);
});
test('connected editors expose Save & Update, disable busy forms, and close only after a confirmed operation',async()=>{
 for(const file of ['StaffEditor','NewsEditor']) {
  const source=await readFile(`src/admin/components/${file}.tsx`,'utf8');
  assert.match(source,/databaseMode\?'Save & Update'/);assert.match(source,/<fieldset disabled=\{Boolean\(databaseBusy\)\}/);
  assert.match(source,/if\(!await persist\(/);assert.match(source,/sectionControls\?\.sectionUncertain \|\| !sectionControls\?\.sectionPublicEnabled/);
  assert.doesNotMatch(source,/saved privately in MySQL|Save changes privately, then publish/);
 }
 const controls=await readFile('src/admin/components/SectionPublishControl.tsx','utf8'),provider=await readFile('src/admin/data/SectionEditorProvider.tsx','utf8');
 assert.doesNotMatch(controls,/publishSection|Confirm publish|>Publish /);assert.match(controls,/No separate Publish|no separate Publish/i);
 assert.match(provider,/return run\('update',candidate,changes,fieldMode\)/);assert.doesNotMatch(provider,/publishSection|run\('save'|\/publish/);assert.match(provider,/setUncertain\(true\)/);
});
