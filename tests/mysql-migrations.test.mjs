import test from 'node:test';
import assert from 'node:assert/strict';
import { migrate, migrationFiles } from '../server/mysql/migrate.mjs';
function migrationPool({lock=1,failDdl=false}={}){
  const ledger=new Map(),calls=[];let releases=0;
  return {ledger,calls,get releases(){return releases;},getConnection:async()=>({
    release(){releases++;},
    async execute(sql,params=[]){calls.push({sql,params});if(sql.startsWith('SELECT GET_LOCK'))return [[{acquired:lock}]];if(sql.startsWith('SELECT RELEASE_LOCK'))return [[{}]];if(sql.startsWith('SELECT sha256'))return [[...(ledger.has(params[0])?[{sha256:ledger.get(params[0])}]:[])]];if(sql.startsWith('INSERT INTO schema_migrations'))ledger.set(params[0],params[1]);return [{affectedRows:1}];},
    async query(sql){calls.push({sql});if(failDdl&&sql.includes('test_fixture'))throw Error('DDL failed');return [];},
  })};
}
test('migration lock, checksum ledger and repeat execution are deterministic',async()=>{
  const pool=migrationPool(),files=[{name:'test.sql',sql:'CREATE TABLE IF NOT EXISTS test_fixture (id INT);\n'}];
  await migrate(pool,files);assert.equal(pool.ledger.size,1);const count=pool.calls.filter(c=>c.sql.includes('CREATE TABLE IF NOT EXISTS test_fixture')).length;
  await migrate(pool,files);assert.equal(pool.calls.filter(c=>c.sql.includes('CREATE TABLE IF NOT EXISTS test_fixture')).length,count);assert.equal(pool.releases,2);assert.ok(pool.calls.some(c=>c.sql.startsWith('SELECT RELEASE_LOCK')));
  await assert.rejects(()=>migrate(pool,[{...files[0],sql:files[0].sql+'-- changed'}]),/checksum mismatch/);
});
test('migration failure never records successful application and releases the lock',async()=>{
  const pool=migrationPool({failDdl:true});await assert.rejects(()=>migrate(pool,[{name:'bad.sql',sql:'CREATE TABLE IF NOT EXISTS test_fixture (id INT);\n'}]),/DDL failed/);assert.equal(pool.ledger.size,0);assert.equal(pool.releases,1);assert.ok(pool.calls.some(c=>c.sql.startsWith('SELECT RELEASE_LOCK')));
});
test('migration lock failure stops without DDL',async()=>{
  const pool=migrationPool({lock:0});await assert.rejects(()=>migrate(pool,[]),/migration lock/);assert.equal(pool.calls.filter(c=>c.sql.startsWith('CREATE')).length,0);assert.equal(pool.releases,1);
});
test('shipped initial schema contains only repeatable creates and all planned domain entities',async()=>{
  const files=await migrationFiles();assert.deepEqual(files.map(file=>file.name),['001_content.sql','002_auth.sql','003_sessions.sql','004_photo_assets.sql','005_content_sections.sql','005_governance.sql','006_administrator_management.sql','007_meetings_section.sql']);const sql=files[0].sql;
  for(const table of ['staff_categories','staff_members','announcements','committees','meetings','documents','document_versions','activity_log','content_revisions','content_state'])assert.match(sql,new RegExp('CREATE TABLE IF NOT EXISTS '+table+' \\('));
  assert.doesNotMatch(sql,/\b(DROP|TRUNCATE|DELETE|ALTER)\b/);assert.match(sql,/ENGINE=InnoDB/);assert.match(sql,/meeting_date DATE/);assert.match(sql,/FOREIGN KEY/);
});
