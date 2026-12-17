// No live database, network listener, runtime setting, publication or account changes.
import './run-admin-batch2.mjs?public-council-guard';
import {spawnSync} from 'node:child_process';
import {resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const root=fileURLToPath(new URL('../../',import.meta.url));
 const env=Object.fromEntries(['PATH','HOME','TMPDIR','LANG'].filter(k=>process.env[k]!==undefined).map(k=>[k,process.env[k]]));
 Object.assign(env,{NODE_ENV:'test',CONTENT_SOURCE:'bundled',PUBLIC_COUNCILS_ENABLED:'false',COUNCIL_MEMBERSHIP_ENABLED:'false',PHOTO_UPLOADS_ENABLED:'false',MYSQL_MIGRATE_ON_START:'false',TEMP_ADMIN_SETUP_ON_START:'false',TEMP_ADMIN_SETUP_CONFIRM_SHARED_DATABASE:'false',NODE_OPTIONS:'--import='+new URL('./run-public-councils.mjs?guard',import.meta.url).href});
 const checks=[['Production build','npm',['run','build']],['Public council privacy/integration tests',process.execPath,['--test','tests/public-councils.test.mjs']],['Existing Batch 2 + 3 regressions',process.execPath,['--test','tests/admin-batch2.test.mjs','tests/admin-batch3.test.mjs']],['Existing admin data/recovery checks',process.execPath,['tests/helpers/load-admin-typescript.mjs','--admin-readiness']]];
 for(const[label,cmd,args]of checks){const r=spawnSync(cmd,args,{cwd:root,env,encoding:'utf8',timeout:180000,maxBuffer:16*1024*1024});const output=(r.stdout||'')+(r.stderr||'');const ok=r.status===0&&!r.error;console.log((ok?'PASS: ':'FAIL: ')+label);console.log(output);if(!ok){if(r.error)console.error(r.error.message);process.exitCode=1;break;}}
 if(!process.exitCode)console.log('PASS: validation complete; no live operations performed.');
}
