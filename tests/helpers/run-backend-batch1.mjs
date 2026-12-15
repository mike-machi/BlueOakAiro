// Run from the repository root: node tests/helpers/run-backend-batch1.mjs
// Test support only. Does not start the application, pull/push, migrate, or publish.
import net from 'node:net';
import { syncBuiltinESMExports } from 'node:module';
import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';

// This same file is preloaded in child Node processes with ?offline-guard.
const loopbacks=new Set(['localhost','127.0.0.1','::1','[::1]']);
const originalConnect=net.Socket.prototype.connect;
net.Socket.prototype.connect=function(...args){
 const list=Array.isArray(args[0])?args[0]:args,first=list[0];
 const options=first&&typeof first==='object'?first:{port:first,host:typeof list[1]==='string'?list[1]:'localhost'};
 if(!loopbacks.has(options.host||'localhost')||Number(options.port)===3306||options.path)
  throw new Error('OFFLINE_VALIDATION: external/MySQL/socket connection blocked');
 return originalConnect.apply(this,args);
};
syncBuiltinESMExports();
const originalFetch=globalThis.fetch;
if(originalFetch)globalThis.fetch=function(input,options){
 const url=new URL(typeof input==='string'||input instanceof URL?input:input.url);
 if(!loopbacks.has(url.hostname)||Number(url.port)===3306)throw new Error('OFFLINE_VALIDATION: external fetch blocked');
 return originalFetch(input,options);
};

if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const root=fileURLToPath(new URL('../../',import.meta.url));
 const env=Object.fromEntries(['PATH','HOME','TMPDIR','LANG'].filter(key=>process.env[key]!==undefined).map(key=>[key,process.env[key]]));
 Object.assign(env,{NODE_ENV:'test',CONTENT_SOURCE:'bundled',MYSQL_MIGRATE_ON_START:'false',TEMP_ADMIN_SETUP_ON_START:'false',TEMP_ADMIN_SETUP_CONFIRM_SHARED_DATABASE:'false',COUNCIL_MEMBERSHIP_ENABLED:'false',PHOTO_UPLOADS_ENABLED:'false',NODE_OPTIONS:'--import='+import.meta.url+'?offline-guard'});
 const files=readdirSync(resolve(root,'tests')).filter(name=>name.endsWith('.test.mjs')).sort().map(name=>'tests/'+name);
 const checks=[
  ['Production build','npm',['run','build']],
  ['Backend/auth/session/startup/hosting tests',process.execPath,['--test',...files,'scripts/hosting.test.mjs']],
  ['Admin data/recovery tests',process.execPath,['scripts/test-admin.mjs']],
 ];
 console.log('Batch 1 validation: clean child environment; external network/default MySQL port blocked.');
 let failed=false;
 for(const [label,command,args]of checks){
  const result=spawnSync(command,args,{cwd:root,env,encoding:'utf8',timeout:120000,maxBuffer:16*1024*1024});
  const output=(result.stdout||'')+(result.stderr||'');
  const counts=['tests','pass','fail','skipped'].map(key=>output.match(new RegExp('^# '+key+' (\\d+)$','m'))?.[0]).filter(Boolean);
  console.log((result.status===0?'PASS: ':'FAIL: ')+label+(counts.length?' — '+counts.join('; '):''));
  if(result.status!==0){failed=true;console.error(output.split('\n').slice(-100).join('\n'));if(result.error)console.error(result.error.code||'Validation process failed');}
 }
 console.log(failed?'Validation failed. Stop and report; do not change settings or run migrations.':'All checks passed. No hosting settings changed. No live database queried or migrated. No GitHub push or publication performed.');
 process.exitCode=failed?1:0;
}
