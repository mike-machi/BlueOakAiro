import test, {before, after} from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'vite';
let vite, readOverviewArea;
before(async()=>{
  vite=await createServer({configFile:false,server:{middlewareMode:true},optimizeDeps:{noDiscovery:true,entries:[],include:[]},appType:'custom',logLevel:'error'});
  ({readOverviewArea}=await vite.ssrLoadModule('/src/admin/data/overview-data.ts'));
});
after(async()=>{await vite?.close();});
const status={source:'bundled',authentication_configured:true,staff_content_enabled:true,announcements_content_enabled:true,public_staff_enabled:true,public_announcements_enabled:true,council_membership_enabled:true,public_councils_enabled:true};
const snapshot={revision:7,categories:[],staff:[{id:'one',status:'draft'},{id:'two',status:'archived'}],announcements:[{id:'news',status:'published'}],people:[],positions:[{id:'role',status:'draft'}],appointments:[]};
test('all three cards read their own private snapshots even with bundled whole-site source',async()=>{
  const paths=[];
  for(const area of ['council','staff','announcements']){
    const result=await readOverviewArea(area,status,async path=>{paths.push(path);return {data:snapshot};});
    assert.equal(result.source,'mysql');assert.equal(result.state,'ready');assert.equal(result.revision,7);assert.equal(result.count,1);assert.equal(result.publicEnabled,true);
  }
  assert.deepEqual(paths,['/api/admin/governance/snapshot','/api/admin/sections/staff/snapshot','/api/admin/sections/announcements/snapshot']);
});
test('disabled sections do not issue a draft read or display a bundled count',async()=>{
  const result=await readOverviewArea('staff',{...status,staff_content_enabled:false},async()=>{throw new Error('Must not request');});
  assert.equal(result.state,'disabled');assert.equal(result.count,undefined);assert.equal(result.source,undefined);
});
test('zero saved records is a valid empty state, not a fallback to bundled records',async()=>{
  const result=await readOverviewArea('staff',status,async()=>({data:{revision:0,categories:[],staff:[]}}));
  assert.equal(result.count,0);assert.equal(result.revision,0);assert.equal(result.source,'mysql');
});
test('invalid responses cannot claim MySQL counts',async()=>{
  for(const data of [{...snapshot,revision:-1},{...snapshot,revision:1.2},{...snapshot,staff:[null]},{revision:1}]){
    await assert.rejects(()=>readOverviewArea('staff',status,async()=>({data})),/invalid/);
  }
});
test('failed reads propagate an error rather than displaying seeded data',async()=>{
  await assert.rejects(()=>readOverviewArea('announcements',status,async()=>{throw new Error('Unauthorized');}),/Unauthorized/);
});
test('public delivery is independent of draft access and the legacy site source',async()=>{
  const result=await readOverviewArea('staff',{...status,public_staff_enabled:false},async()=>({data:snapshot}));
  assert.equal(result.source,'mysql');assert.equal(result.publicEnabled,false);
  const council=await readOverviewArea('council',{...status,public_councils_enabled:undefined},async()=>({data:snapshot}));
  assert.equal(council.source,'mysql');assert.equal(council.publicEnabled,undefined);
});
