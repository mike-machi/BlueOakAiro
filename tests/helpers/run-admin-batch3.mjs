// Run from repo root; no live database, listener, account, roster or flag changes.
import './run-admin-batch2.mjs?batch3-socket-free-guard';
import {spawnSync} from 'node:child_process';
import {resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const root=fileURLToPath(new URL('../../',import.meta.url));
 const env=Object.fromEntries(['PATH','HOME','TMPDIR','LANG'].filter(k=>process.env[k]!==undefined).map(k=>[k,process.env[k]]));
 Object.assign(env,{NODE_ENV:'test',CONTENT_SOURCE:'bundled',MYSQL_MIGRATE_ON_START:'false',TEMP_ADMIN_SETUP_ON_START:'false',TEMP_ADMIN_SETUP_CONFIRM_SHARED_DATABASE:'false',COUNCIL_MEMBERSHIP_ENABLED:'false',PHOTO_UPLOADS_ENABLED:'false',NODE_OPTIONS:'--import='+new URL('./run-admin-batch3.mjs?guard',import.meta.url).href});
 const checks=[['Production build','npm',['run','build']],['Batch 2 + Batch 3 socket-free tests',process.execPath,['--test','tests/admin-batch2.test.mjs','tests/admin-batch3.test.mjs']],['Existing admin data/recovery checks',process.execPath,['tests/helpers/load-admin-typescript.mjs','--admin-readiness']]];
 let failed=false;
 console.log('Batch 3: clean environment; no listeners, external connections or MySQL. Real hosting flags are not changed.');
 for(const[label,cmd,args]of checks){const r=spawnSync(cmd,args,{cwd:root,env,encoding:'utf8',timeout:180000,maxBuffer:16*1024*1024});const output=(r.stdout||'')+(r.stderr||'');const ok=r.status===0&&!r.error;failed ||= !ok;console.log((ok?'PASS: ':'FAIL: ')+label);console.log(output);if(r.error)console.error(r.error.message);}
 console.log(failed?'FAIL: stop and report; no migration/config repair authorized.':'PASS: Batch 3 validation complete. No live operations performed.');process.exitCode=failed?1:0;
}
