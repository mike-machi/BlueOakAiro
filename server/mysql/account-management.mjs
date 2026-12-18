import { createHash, randomBytes } from 'node:crypto';
import { hashPassword, verifyPassword, validatePasswordStrength } from '../password.mjs';
import { checkAccountCooldown, recordFailedAttempt, clearFailedAttempts } from './session-repository.mjs';
export const accountSelect = 'SELECT a.*, p.display_name, p.access_role, p.activated FROM admin_accounts a JOIN admin_account_profiles p ON p.account_id = a.id';
export const accountUser = a => ({id:`account:${a.id}`,name:a.display_name,email:a.email,role:a.access_role});
export const fail = (status,code,message) => {throw Object.assign(new Error(message),{status,code});};
const digest = value => createHash('sha256').update(value).digest();
const numericId = value => {
 if(typeof value !== 'string'||!/^account:[1-9][0-9]{0,9}$/.test(value))fail(400,'INVALID_ACCOUNT','Select a valid administrator.');
 const id=Number(value.slice(8));if(id>4294967295)fail(400,'INVALID_ACCOUNT','Select a valid administrator.');return id;
};
const validRole = role => ['owner','admin'].includes(role);
const sameEmail = (a,b) => a.trim().toLowerCase()===b.trim().toLowerCase();
const dbTime = value => new Date(value).getTime();
export function createAccountManagement(getPool,{idleTimeoutMs=1800000,maxFailures=5,cooldownMs=900000}={}) {
 async function tx(work) {
  const c=await getPool().getConnection();
  try {await c.beginTransaction();const [rows]=await c.execute('SELECT id FROM admin_account_guard WHERE id = 1 FOR UPDATE');
   if(rows.length!==1)fail(503,'AUTH_UNAVAILABLE','The administrator update is incomplete. Contact the site operator.');
   const value=await work(c);await c.commit();return value;
  } catch(e) {await c.rollback().catch(()=>{});throw e;} finally {c.release();}
 }
 async function authenticated(c,raw,now,owner=false) {
  if(typeof raw!=='string'||!/^\w{64}$/.test(raw)||!/^[0-9a-f]{64}$/.test(raw))fail(401,'AUTH_REQUIRED','Sign in again.');
  const [sessions]=await c.execute('SELECT id,account_id,expires_at,last_seen_at,invalidated FROM admin_sessions WHERE token_hash = ? FOR UPDATE',[digest(Buffer.from(raw,'hex'))]);
  const s=sessions[0];
  if(!s||Number(s.invalidated)||!Number.isFinite(dbTime(s.expires_at))||!Number.isFinite(dbTime(s.last_seen_at))||now>=dbTime(s.expires_at)||now-dbTime(s.last_seen_at)>=idleTimeoutMs)fail(401,'AUTH_REQUIRED','Sign in again.');
  const [rows]=await c.execute(accountSelect+' WHERE a.id = ? FOR UPDATE',[Number(s.account_id)]);const a=rows[0];
  if(!a||Number(a.disabled)||!Number(a.activated)||!validRole(a.access_role))fail(401,'AUTH_REQUIRED','Sign in again.');
  if(owner&&a.access_role!=='owner')fail(403,'OWNER_REQUIRED','Only an Owner can manage administrator accounts.');
  await c.execute('UPDATE admin_sessions SET last_seen_at = ? WHERE id = ?',[new Date(now).toISOString().replace('T',' ').replace('Z',''),s.id]);
  return a;
 }
 async function reauth(c,a,password) {
  const cooldown=await checkAccountCooldown({pool:c,accountId:a.id});
  if(cooldown.locked)fail(429,'ACCOUNT_LOCKED','Too many failed attempts. Try again later.');
  if(!await verifyPassword(password,a.password_hash)) {
   await recordFailedAttempt({pool:c,accountId:a.id,maxFailures,cooldownMs});return false;
  }
  await clearFailedAttempts({pool:c,accountId:a.id});return true;
 }
 async function audit(c,now,actor,action,target) {await c.execute('INSERT INTO admin_account_audit (at_ms,actor_id,action,target_id) VALUES (?,?,?,?)',[now,actor,action,target]);}
 async function revoke(c,id) {await c.execute('UPDATE admin_sessions SET invalidated = TRUE WHERE account_id = ? AND invalidated = FALSE',[id]);await c.execute('DELETE FROM admin_account_tokens WHERE account_id = ?',[id]);}
 async function lastOwner(c,a) {
  if(a.access_role!=='owner'||Number(a.disabled)||!Number(a.activated))return;
  const [owners]=await c.execute("SELECT a.id FROM admin_accounts a JOIN admin_account_profiles p ON p.account_id = a.id WHERE p.access_role = 'owner' AND p.activated = TRUE AND a.disabled = FALSE FOR UPDATE");
  if(owners.length<=1)fail(409,'LAST_OWNER','Keep at least one active Owner. Add another Owner first.');
 }
 function passwordCheck(value) {
  if(typeof value!=='string'||value.length>128||value.length<15)fail(400,'INVALID_PASSWORD','Use 15–128 characters with uppercase, lowercase, a number and a symbol.');
  const error=validatePasswordStrength(value);if(error)fail(400,'INVALID_PASSWORD',error);
 }
 return {
  async list(raw,now=Date.now()) {return tx(async c=>{
   await authenticated(c,raw,now,true);const [rows]=await c.execute(accountSelect+' ORDER BY a.id');
   const [events]=await c.execute('SELECT id,at_ms,actor_id,action,target_id FROM admin_account_audit ORDER BY id DESC LIMIT 100');
   const names=new Map(rows.map(a=>[`account:${a.id}`,`${a.display_name} (${a.email})`]));
   return {accounts:rows.map(a=>({...accountUser(a),status:Number(a.disabled)?'disabled':Number(a.activated)?'active':'pending'})),audit:events.map(e=>({id:String(e.id),at:new Date(Number(e.at_ms)).toISOString(),actor:names.get(e.actor_id)||e.actor_id,action:e.action,target:names.get(e.target_id)||e.target_id}))};
  });},
  async manage(raw,body,origin,now=Date.now()) {return tx(async c=>{
   const actor=await authenticated(c,raw,now,true);
   if(!await reauth(c,actor,body.currentPassword))return {reauthFailed:true};
   let id,purpose;
   if(body.action==='invite') {
    const name=typeof body.name==='string'?body.name.trim():'',email=typeof body.email==='string'?body.email.trim().toLowerCase():'';
    if(!name||name.length>160||/[\u0000-\u001f\u007f]/.test(name))fail(400,'INVALID_NAME','Enter a name of up to 160 characters.');
    if(email.length>254||! /^[A-Za-z0-9.!#$%&'*+\/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9.-]*[A-Za-z0-9])?\.[A-Za-z]{2,}$/.test(email))fail(400,'INVALID_EMAIL','Enter a valid email address.');
    if(!validRole(body.role))fail(400,'INVALID_ROLE','Choose Owner or Administrator.');
    const [accounts]=await c.execute('SELECT id,email FROM admin_accounts ORDER BY id FOR UPDATE');
    if(accounts.some(a=>sameEmail(a.email,email)))fail(409,'ACCOUNT_EXISTS','This email already has an account. Reset or reactivate it instead.');
    const hash=await hashPassword(randomBytes(32).toString('base64url'));
    const [insert]=await c.execute('INSERT INTO admin_accounts (singleton_guard,email,password_hash,disabled) VALUES (NULL,?,?,FALSE)',[email,hash]);id=Number(insert.insertId);
    if(!Number.isInteger(id)||id<1||id>4294967295)fail(503,'AUTH_UNAVAILABLE','The account could not be created.');
    await c.execute('INSERT INTO admin_account_profiles (account_id,display_name,access_role,activated) VALUES (?,?,?,FALSE)',[id,name,body.role]);purpose='invite';
   } else {
    id=numericId(body.id);const [rows]=await c.execute(accountSelect+' WHERE a.id = ? FOR UPDATE',[id]);const a=rows[0];
    if(!a)fail(404,'ACCOUNT_NOT_FOUND','Administrator not found.');
    if(body.action==='deactivate') {
     await lastOwner(c,a);await c.execute('UPDATE admin_accounts SET disabled = TRUE WHERE id = ?',[id]);await revoke(c,id);await audit(c,now,`account:${actor.id}`,'deactivated',`account:${id}`);return {ok:true};
    }
    if(body.action==='reactivate') {
     if(!Number(a.disabled))fail(409,'ALREADY_ACTIVE','This account is already active.');
     await c.execute('UPDATE admin_accounts SET disabled = FALSE WHERE id = ?',[id]);await clearFailedAttempts({pool:c,accountId:id});await revoke(c,id);await audit(c,now,`account:${actor.id}`,'reactivated',`account:${id}`);return {ok:true};
    }
    if(body.action==='role') {
     if(!validRole(body.role))fail(400,'INVALID_ROLE','Choose Owner or Administrator.');
     if(body.role!==a.access_role) {if(body.role==='admin')await lastOwner(c,a);await c.execute('UPDATE admin_account_profiles SET access_role = ? WHERE account_id = ?',[body.role,id]);await revoke(c,id);await audit(c,now,`account:${actor.id}`,'role changed to '+body.role,`account:${id}`);}return {ok:true};
    }
    if(body.action!=='reset')fail(400,'INVALID_ACTION','Select a supported account action.');
    if(Number(a.disabled))fail(409,'ACCOUNT_DISABLED','Reactivate this account before issuing a link.');purpose=Number(a.activated)?'reset':'invite';
   }
   await c.execute('DELETE FROM admin_account_tokens WHERE account_id = ?',[id]);
   const token=randomBytes(32).toString('base64url'),expiresAt=now+(purpose==='invite'?24:1)*3600000;
   await c.execute('INSERT INTO admin_account_tokens (token_hash,account_id,purpose,expires_ms) VALUES (?,?,?,?)',[digest(token),id,purpose,expiresAt]);
   await audit(c,now,`account:${actor.id}`,purpose==='invite'?'setup link issued':'reset link issued',`account:${id}`);
   return {setupUrl:`${origin}/admin/account-setup#token=${token}`,expiresAt};
  });},
  async complete(token,password,now=Date.now()) {
   if(typeof token!=='string'||!/^[A-Za-z0-9_-]{43}$/.test(token))fail(400,'INVALID_SETUP','Use a valid private setup link.');passwordCheck(password);
   return tx(async c=>{
    const [tokens]=await c.execute('SELECT * FROM admin_account_tokens WHERE token_hash = ? FOR UPDATE',[digest(token)]),t=tokens[0];
    if(!t||now>=Number(t.expires_ms))fail(400,'SETUP_EXPIRED','This link is invalid, expired, or already used. Ask an Owner for a new one.');
    const [rows]=await c.execute(accountSelect+' WHERE a.id = ? FOR UPDATE',[t.account_id]),a=rows[0];
    if(!a||Number(a.disabled)||(t.purpose==='invite'&&Number(a.activated))||(t.purpose==='reset'&&!Number(a.activated)))fail(400,'SETUP_EXPIRED','This link is no longer valid.');
    await c.execute('UPDATE admin_accounts SET password_hash = ? WHERE id = ?',[await hashPassword(password),a.id]);
    await c.execute('UPDATE admin_account_profiles SET activated = TRUE WHERE account_id = ?',[a.id]);await clearFailedAttempts({pool:c,accountId:a.id});await revoke(c,a.id);
    await audit(c,now,`account:${a.id}`,t.purpose==='invite'?'account setup completed':'password reset completed',`account:${a.id}`);return {ok:true};
   });
  },
  async change(raw,body,now=Date.now()) {passwordCheck(body.password);return tx(async c=>{
   const a=await authenticated(c,raw,now);if(!await reauth(c,a,body.currentPassword))return {reauthFailed:true};
   await c.execute('UPDATE admin_accounts SET password_hash = ? WHERE id = ?',[await hashPassword(body.password),a.id]);await revoke(c,a.id);
   await audit(c,now,`account:${a.id}`,'password changed',`account:${a.id}`);return {ok:true};
  });},
  async recover(email,password,now=Date.now()) {passwordCheck(password);return tx(async c=>{
   const [rows]=await c.execute(accountSelect+' ORDER BY a.id FOR UPDATE');const a=rows.find(a=>sameEmail(a.email,email));
   if(!a)fail(404,'ACCOUNT_NOT_FOUND','The named account was not found. Recovery never creates an account.');
   await c.execute('UPDATE admin_accounts SET password_hash = ?, disabled = FALSE WHERE id = ?',[await hashPassword(password),a.id]);
   await c.execute("UPDATE admin_account_profiles SET access_role = 'owner', activated = TRUE WHERE account_id = ?",[a.id]);
   await clearFailedAttempts({pool:c,accountId:a.id});await revoke(c,a.id);await audit(c,now,'site-operator','owner recovery',`account:${a.id}`);return {ok:true};
  });},
 };
}
