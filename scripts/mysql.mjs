// Operator-only commands. No live migration or import happens during npm install/build.
import { readFile } from 'node:fs/promises';
import { createMysqlRepository } from '../server/mysql/repository.mjs';
import { migrate } from '../server/mysql/migrate.mjs';
const [command,...args]=process.argv.slice(2);
if(!['check','migrate','import'].includes(command)){
  console.error('Usage: node scripts/mysql.mjs check | migrate --confirm-shared-database | import --file FILE --actor ADMIN_ID --confirm-shared-database');process.exit(1);
}
if(command!=='check'&&!args.includes('--confirm-shared-database')){
  console.error('GoDaddy preview and publish may share this database. Review the target and backups, then add --confirm-shared-database.');process.exit(1);
}
const value=name=>{const i=args.indexOf(name);return i>=0?args[i+1]:undefined;};
const repo=createMysqlRepository();
try{
  if(command==='migrate'){await migrate(repo.getPool());console.log('MySQL migrations completed. No content was imported or published.');}
  if(command==='check'){const result=await repo.check();console.log(JSON.stringify(result,null,2));}
  if(command==='import'){
    const file=value('--file'),actor=value('--actor');
    if(!file||!actor)throw Error('Import requires --file and --actor.');
    const buffer=await readFile(file);
    if(buffer.length>5*1024*1024)throw Error('Import metadata exceeds 5 MiB. No file bytes are supported.');
    let raw;
    try { raw=JSON.parse(buffer.toString('utf8')); }
    catch { throw Error('Import file must contain valid JSON metadata. No content was imported.'); }
    if(raw.migration_review?.requires_acknowledgement && !args.includes('--accept-reconciliation')) throw Error('Review migration_review in this seed, then explicitly add --accept-reconciliation.');
    delete raw.migration_review;
    const result=await repo.importSnapshot(raw,{actorId:actor});
    console.log(JSON.stringify({revision:result.revision,unchanged:result.import_unchanged||false,published:false,message:'Draft-only import. Review links and content through a future authenticated admin connection before publishing.'},null,2));
  }
}catch(error){console.error('MySQL operation failed:',error.code||error.name||'Error',error.code?.startsWith('ER_')?'Check schema, connection permissions and GoDaddy logs.':error.message);process.exitCode=1;}
finally{await repo.close();}
