// Run from repository root. Build + 38 Batch 2 checks + the same 12 existing admin checks.
// All child processes refuse listeners; does not replace the Batch 1 HTTP/hosting suite.
import './run-backend-batch1.mjs?offline-guard';
import net from 'node:net';
import {syncBuiltinESMExports} from 'node:module';
import {spawnSync} from 'node:child_process';
import {resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
net.Server.prototype.listen=function(){throw new Error('BATCH2_VALIDATION: opening network listeners is forbidden');};
syncBuiltinESMExports();
// This file is also preloaded with a query suffix in children; never start another runner there.
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const root=fileURLToPath(new URL('../../',import.meta.url));
 const env=Object.fromEntries(['PATH','HOME','TMPDIR','LANG'].filter(k=>process.env[k]!==undefined).map(k=>[k,process.env[k]]));
 Object.assign(env,{NODE_ENV:'test',CONTENT_SOURCE:'bundled',MYSQL_MIGRATE_ON_START:'false',TEMP_ADMIN_SETUP_ON_START:'false',TEMP_ADMIN_SETUP_CONFIRM_SHARED_DATABASE:'false',COUNCIL_MEMBERSHIP_ENABLED:'false',PHOTO_UPLOADS_ENABLED:'false',NODE_OPTIONS:'--import='+new URL('./run-admin-batch2.mjs?socket-free-guard',import.meta.url).href});
 const checks=[['Production build','npm',['run','build']],['Batch 2 socket-free tests',process.execPath,['--test','tests/admin-batch2.test.mjs']],['Existing admin data/recovery tests',process.execPath,['tests/helpers/load-admin-typescript.mjs','--admin-readiness']]];
 let failed=false;
 console.log('Batch 2 validation: clean child environment; network listeners, external connections and MySQL blocked. No Batch 1 HTTP tests rerun.');
 for(const [label,command,args]of checks){
  const r=spawnSync(command,args,{cwd:root,env,encoding:'utf8',timeout:180000,maxBuffer:16*1024*1024});
  const output=(r.stdout||'')+(r.stderr||'');
  const counts=['tests','pass','fail','cancelled','skipped'].map(k=>output.match(new RegExp('^# '+k+' (\\d+)$','m'))?.[0]).filter(Boolean);
  const ok=r.status===0&&!r.error;failed ||= !ok;
  console.log((ok?'PASS: ':'FAIL: ')+label+(counts.length?' — '+counts.join('; '):''));
  if(!ok){console.error('Complete diagnostic output for '+label+':\n'+output);if(r.error)console.error(r.error.code||r.error.message);}
 }
 console.log(failed?'Validation failed. Stop and report diagnostics; do not change hosting settings or retry migrations.':'Batch 2 checks passed without network listeners. No hosting settings, database, accounts, GitHub or publication changed. Batch 1 hosting tests remain a separate environment-limited check.');
 process.exitCode=failed?1:0;
}
