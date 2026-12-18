/** Startup-only operator authority. No HTTP route, stdin, argv, bootstrap or account creation.
 * Receipts share the append-only account audit and account-guard transaction used by
 * every account-management mutation. The schema advisory lock excludes migrations.
 * Database restores rewind receipts: disable recovery and retire request config BEFORE restore.
 */
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import { migrationFiles } from './mysql/migrate.mjs';
import { recoveryShape } from './mysql/operator-recovery-shape.mjs';
import { createMysqlPool } from './mysql/connection.mjs';
import { hashPassword, validatePasswordStrength } from './password.mjs';
const failure=()=>new Error('Operator recovery failed. Startup stopped; inspect status before retrying.');
const requireSafe=condition=>{if(!condition)throw failure();};
const log=(logger,level,message)=>{try{logger[level](message);}catch{/* Never leak or mask the primary outcome. */}};
export async function runOperatorRecovery({env=process.env,pool:injectedPool,poolFactory=createMysqlPool,hashFn=hashPassword,now=Date.now,logger=console}={}) {
 let owned=null,c=null,locked=false,inTransaction=false,password='',passwordHash='';
 try {
  if(env.OPERATOR_RECOVERY_ENABLED===undefined||env.OPERATOR_RECOVERY_ENABLED==='false')return {status:'disabled'};
  requireSafe(env.OPERATOR_RECOVERY_ENABLED==='true'&&env.OPERATOR_RECOVERY_CONFIRM==='RECOVER_EXISTING_ACCOUNT'&&env.ADMIN_AUTH_MODE==='password');
  for(const key of ['MYSQL_MIGRATE_ON_START','MYSQL_PREFLIGHT_ON_START','TEMP_ADMIN_SETUP_ON_START','TEMP_ADMIN_SETUP_CONFIRM_SHARED_DATABASE'])requireSafe(env[key]===undefined||env[key]==='false');
  const request=env.OPERATOR_RECOVERY_REQUEST_ID,target=env.OPERATOR_RECOVERY_ACCOUNT_ID;
  requireSafe(typeof request==='string'&&/^[0-9a-f]{32}$/.test(request));
  requireSafe(typeof target==='string'&&/^[1-9][0-9]{0,9}$/.test(target)&&Number(target)<=4294967295);
  const accountId=Number(target),targetId='account:'+target,action='operator recovery:'+request;
  const pool=injectedPool===undefined?(owned=poolFactory(env)):injectedPool;
  c=await pool.getConnection();
  const [[lock]]=await c.execute('SELECT GET_LOCK(?, 10) AS acquired',['blueoak-schema-v1']);requireSafe(Number(lock?.acquired)===1);locked=true;
  const files=await migrationFiles();
  const [ledger]=await c.execute('SELECT name,sha256 FROM schema_migrations ORDER BY name');
  requireSafe(files.length===7&&ledger.length===7&&files.every((f,i)=>f.name===ledger[i].name&&createHash('sha256').update(f.sql).digest('hex')===ledger[i].sha256));
  const expected=JSON.parse(await readFile(new URL('./mysql/operator-recovery-schema.json',import.meta.url),'utf8'));
  requireSafe(isDeepStrictEqual(await recoveryShape(c),expected));
  await c.beginTransaction();inTransaction=true;
  const [guard]=await c.execute('SELECT id FROM admin_account_guard WHERE id = 1 FOR UPDATE');requireSafe(guard.length===1);
  const [receipts]=await c.execute('SELECT actor_id,target_id FROM admin_account_audit WHERE action = ? FOR UPDATE',[action]);
  if(receipts.length) {
   requireSafe(receipts.length===1&&receipts[0].actor_id==='site-operator'&&receipts[0].target_id===targetId);
   await c.commit();inTransaction=false;
   log(logger,'info','[startup] Operator recovery already completed. No changes made.');return {status:'already-completed'};
  }
  const expiry=env.OPERATOR_RECOVERY_EXPIRES_AT;
  requireSafe(typeof expiry==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(expiry));
  const deadline=Date.parse(expiry),at=now();
  requireSafe(Number.isFinite(deadline)&&Number.isFinite(at)&&new Date(deadline).toISOString().replace('.000Z','Z')===expiry.replace('.000Z','Z')&&deadline>at&&deadline-at<=900000);
  const [accounts]=await c.execute('SELECT a.id FROM admin_accounts a JOIN admin_account_profiles p ON p.account_id = a.id WHERE a.id = ? FOR UPDATE',[accountId]);requireSafe(accounts.length===1);
  password=env.OPERATOR_RECOVERY_PASSWORD;
  requireSafe(typeof password==='string'&&password.length>=15&&password.length<=128&&validatePasswordStrength(password)===null);
  passwordHash=await hashFn(password);password='';
  requireSafe(typeof passwordHash==='string'&&passwordHash.startsWith('scrypt$')&&now()<deadline);
  await c.execute('UPDATE admin_accounts SET password_hash = ?, disabled = FALSE WHERE id = ?',[passwordHash,accountId]);
  await c.execute("UPDATE admin_account_profiles SET access_role = 'owner', activated = TRUE WHERE account_id = ?",[accountId]);
  await c.execute('DELETE FROM admin_login_attempts WHERE account_id = ?',[accountId]);
  await c.execute('UPDATE admin_sessions SET invalidated = TRUE WHERE account_id = ? AND invalidated = FALSE',[accountId]);
  await c.execute('DELETE FROM admin_account_tokens WHERE account_id = ?',[accountId]);
  await c.execute('INSERT INTO admin_account_audit (at_ms,actor_id,action,target_id) VALUES (?,?,?,?)',[at,'site-operator',action,targetId]);
  await c.commit();inTransaction=false;
  log(logger,'info','[startup] Operator recovery completed. Disable recovery and remove its password from hosting settings.');
  return {status:'completed'};
 } catch {
  if(inTransaction&&c)try{await c.rollback();}catch{/* A receipt resolves an uncertain commit on the next approved startup. */}
  log(logger,'error','[startup] Operator recovery failed.');throw failure();
 } finally {
  password='';passwordHash='';try{delete env.OPERATOR_RECOVERY_PASSWORD;}catch{/* JS strings cannot be securely erased; host store is separate. */}
  if(c){if(locked)try{await c.execute('SELECT RELEASE_LOCK(?)',['blueoak-schema-v1']);}catch{}try{c.release();}catch{}}
  if(owned)try{await owned.end();}catch{/* Cleanup must not mask outcome. */}
 }
}
