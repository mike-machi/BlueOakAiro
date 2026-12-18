// Replacement-package tests. Real-engine section ONLY uses an explicit local Unix socket,
// never MYSQL_*, DATABASE_URL, the app pool factory, .env, or any hosted database.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { Readable } from 'node:stream';
import { randomBytes, createHash } from 'node:crypto';
import mysql from 'mysql2/promise';
import { migrate, migrationFiles } from '../server/mysql/migrate.mjs';
import { createAuthService } from '../server/auth-service.mjs';
import { createAuthRoutes } from '../server/auth-routes.mjs';
import { createIfMissing } from '../server/mysql/auth-repository.mjs';
import { createAccountManagement } from '../server/mysql/account-management.mjs';
import { createSession } from '../server/mysql/session-repository.mjs';
import { hashPassword, verifyPassword } from '../server/password.mjs';
const origin='https://school.example.test';
const socket=process.env.BLUEOAK_ISOLATED_MYSQL_SOCKET;
const password=()=>`Test-${randomBytes(16).toString('hex')}-Aa9!`;
const sql006=await readFile(new URL('../server/mysql/migrations/006_administrator_management.sql',import.meta.url),'utf8');
test('006 transitions NULL guard without deleting accounts, credentials or prior migrations',()=>{
 assert.match(sql006,/MODIFY singleton_guard TINYINT UNSIGNED NULL DEFAULT NULL/);
 assert.doesNotMatch(sql006,/\b(?:DROP|DELETE|TRUNCATE)\b|UPDATE admin_accounts|password_hash/i);
 assert.match(sql006,/FROM admin_accounts WHERE singleton_guard = 0/);
 assert.doesNotMatch(sql006,/WHERE id = 1|admin_id TINYINT/);
});
test('new account foreign keys match the existing INT UNSIGNED account identity',()=>{
 assert.equal((sql006.match(/account_id INT UNSIGNED/g)||[]).length,2);
 assert.equal((sql006.match(/REFERENCES admin_accounts\(id\)/g)||[]).length,2);
});
test('hosted adapter, endpoints, cookie and account actor contract are retained',async()=>{
 const service=await readFile(new URL('../server/auth-service.mjs',import.meta.url),'utf8');
 assert.match(service,/account:\$\{session.accountId\}/);assert.match(service,/SameSite=Strict; Path=\/api/);
 assert.match(service,/expectedPasswordHash: account.password_hash/);
 const adapter=await readFile(new URL('../server/auth-adapter.mjs',import.meta.url),'utf8');assert.match(adapter,/createAuthService/);assert.doesNotMatch(adapter,/createAdminAuth/);
});
test('no public recovery endpoint or raw password/token audit field',async()=>{
 const routes=await readFile(new URL('../server/auth-routes.mjs',import.meta.url),'utf8');assert.doesNotMatch(routes,/recover-owner|\/recover/);
 assert.match(sql006,/token_hash BINARY\(32\)/);assert.doesNotMatch(sql006,/raw_token|plaintext|password VARCHAR/);
});
function req(method,path,body,raw,extra={}) {
 const r=Readable.from(body===undefined?[]:[Buffer.from(JSON.stringify(body))]);
 Object.assign(r,{method,url:path,socket:{remoteAddress:'127.0.0.1'},headers:{origin,'x-requested-with':'XMLHttpRequest',...(body===undefined?{}:{'content-type':'application/json'}),...(raw?{cookie:`blueoak_admin_session=${raw}`} : {}),...extra}});return r;
}
async function dispatch(service,path,body,raw,headers={},method=body===undefined?'GET':'POST') {
 let status,result,responseHeaders={};const r=req(method,path,body,raw,headers);
 const res={headersSent:false,destroyed:false,setHeader(k,v){responseHeaders[k.toLowerCase()]=v;},writeHead(s,h){status=s;Object.assign(responseHeaders,h);this.headersSent=true;},end(v){result=JSON.parse(v);}};
 const handled=await createAuthRoutes({authService:service,logger:{error(){}}})(r,res,path);
 return {handled,status,body:result,headers:responseHeaders};
}
async function signIn(service,email,pw) {const result=await service.login(req('POST','/api/auth/login',{email,password:pw}));assert.match(result.cookie,/HttpOnly; Secure; SameSite=Strict; Path=\/api/);return /blueoak_admin_session=([0-9a-f]{64})/.exec(result.cookie)[1];}

test('disposable real-MySQL8 migration and account-security acceptance',{skip:!socket},async t=>{
 assert.match(socket,/^\/tmp\/blueoak-mysql8-run\/mysql\.sock$/,'Only this disposable local socket is allowed.');
 const admin=await mysql.createConnection({socketPath:socket,user:'root',timezone:'Z',dateStrings:true});
 const database='blueoak_admin_isolated_'+randomBytes(6).toString('hex');let pool,service;
 try {
  await admin.query('CREATE DATABASE `'+database+'` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
  pool=mysql.createPool({socketPath:socket,user:'root',database,timezone:'Z',dateStrings:true,connectionLimit:8});
  const files=await migrationFiles(),prior=files.filter(f=>f.name!=='006_administrator_management.sql'),incoming=files.find(f=>f.name==='006_administrator_management.sql');
  const ownerPw=password();let owner,secondOwner,adminId,adminRaw,inviteRaw,setupLink;
  const ownerHash=await hashPassword(ownerPw);await migrate(pool,prior);
  await pool.execute('INSERT INTO admin_accounts (id,singleton_guard,email,password_hash) VALUES (42,0,?,?)',['owner@example.test',ownerHash]);
  await pool.execute('UPDATE content_state SET revision = 7 WHERE id = 1');
  const oldToken=await createSession({pool,accountId:42,expiresAt:new Date(Date.now()+3600000)});
  await t.test('partial DDL is unrecorded and repeatable on the real engine',async()=>{
   const interrupted={async getConnection(){const c=await pool.getConnection();return {execute:(...a)=>c.execute(...a),release:()=>c.release(),async query(sql){if(sql.startsWith('INSERT IGNORE INTO admin_account_guard'))throw Error('injected-interruption');return c.query(sql);}};}};
   await assert.rejects(()=>migrate(interrupted,[incoming]),/injected-interruption/);
   const [ledger]=await pool.execute('SELECT name FROM schema_migrations WHERE name = ?',[incoming.name]);assert.equal(ledger.length,0);
   await migrate(pool,files);await migrate(pool,files);
   const [rows]=await pool.execute('SELECT name FROM schema_migrations ORDER BY name');assert.equal(rows.length,7);
  });
  await t.test('legacy ID42, password hash, session, content revision, checksums survive',async()=>{
   const [[a]]=await pool.execute('SELECT * FROM admin_accounts WHERE id = 42');assert.equal(a.password_hash,ownerHash);assert.equal(a.singleton_guard,0);
   const [[p]]=await pool.execute('SELECT * FROM admin_account_profiles WHERE account_id = 42');assert.equal(p.access_role,'owner');assert.equal(Number(p.activated),1);
   const [[state]]=await pool.execute('SELECT revision FROM content_state WHERE id = 1');assert.equal(Number(state.revision),7);
   const [ledger]=await pool.execute('SELECT name,sha256 FROM schema_migrations');for(const f of files)assert.equal(ledger.find(l=>l.name===f.name).sha256,createHash('sha256').update(f.sql).digest('hex'));
   service=createAuthService({env:{APP_ORIGIN:origin,AUTH_IP_MAX_ATTEMPTS:'500'},pool});
   assert.equal((await service.getSession(req('GET','/api/auth/me',undefined,oldToken.toString('hex')))).user.id,'account:42');
   owner=await signIn(service,'OWNER@example.test',ownerPw);
  });
  await t.test('owner list is redacted; anonymous and CSRF requests are rejected',async()=>{
   const r=await dispatch(service,'/api/auth/accounts',undefined,owner);assert.equal(r.status,200);assert.equal(r.body.accounts[0].id,'account:42');assert.doesNotMatch(JSON.stringify(r.body),/scrypt\$|password_hash|token_hash/);
   assert.equal((await dispatch(service,'/api/auth/accounts')).status,401);
   assert.equal((await dispatch(service,'/api/auth/accounts',undefined,owner,{'x-requested-with':''})).status,403);
   for(const headers of [{origin:'https://evil.example.test'},{'sec-fetch-site':'cross-site'},{'content-type':'text/plain'},{'x-requested-with':''}])assert.ok([403,415].includes((await dispatch(service,'/api/auth/accounts',{action:'invite',currentPassword:ownerPw,name:'A',email:'a@example.test',role:'admin'},owner,headers)).status));
  });
  await t.test('confirmation failures commit cooldown but no account or audit writes',async()=>{
   const r=await dispatch(service,'/api/auth/accounts',{action:'invite',name:'No write',email:'bad@example.test',role:'admin',currentPassword:'wrong'},owner);assert.equal(r.status,401);assert.equal(r.body.error.code,'REAUTH_FAILED');
   const [[attempt]]=await pool.execute('SELECT failed_count FROM admin_login_attempts WHERE account_id = 42');assert.equal(attempt.failed_count,1);
   const [[count]]=await pool.execute('SELECT COUNT(*) AS count FROM admin_accounts');assert.equal(Number(count.count),1);
   const [[audit]]=await pool.execute('SELECT COUNT(*) AS count FROM admin_account_audit');assert.equal(Number(audit.count),0);
  });
  await t.test('last active Owner cannot be deactivated or demoted',async()=>{
   for(const action of ['deactivate','role'])assert.equal((await dispatch(service,'/api/auth/accounts',{action,id:'account:42',...(action==='role'?{role:'admin'}:{}),currentPassword:ownerPw},owner)).body.error.code,'LAST_OWNER');
  });
  await t.test('invitation creates a distinct INT account, NULL guard and hashed private token',async()=>{
   const r=await dispatch(service,'/api/auth/accounts',{action:'invite',name:'Test Administrator',email:'admin@example.test',role:'admin',currentPassword:ownerPw},owner);assert.equal(r.status,200);setupLink=r.body.setupUrl;inviteRaw=new URL(setupLink).hash.slice(7);
   const [[a]]=await pool.execute('SELECT * FROM admin_accounts WHERE email = ?',['admin@example.test']);adminId=a.id;assert.notEqual(adminId,42);assert.equal(a.singleton_guard,null);
   const [[token]]=await pool.execute('SELECT HEX(token_hash) AS hash FROM admin_account_tokens WHERE account_id = ?',[adminId]);assert.equal(token.hash.toLowerCase(),createHash('sha256').update(inviteRaw).digest('hex'));assert.ok(!token.hash.includes(inviteRaw));
   await assert.rejects(()=>service.login(req('POST','/api/auth/login',{email:a.email,password:ownerPw})),e=>e.status===401);
  });
  const adminPw=password();
  await t.test('setup requires exact origin, strong password and a single-use token',async()=>{
   assert.equal((await dispatch(service,'/api/auth/complete-setup',{token:inviteRaw,password:adminPw},undefined,{origin:'https://evil.example.test'})).status,403);
   assert.equal((await dispatch(service,'/api/auth/complete-setup',{token:inviteRaw,password:'no'})).status,400);
   const races=await Promise.all([dispatch(service,'/api/auth/complete-setup',{token:inviteRaw,password:adminPw}),dispatch(service,'/api/auth/complete-setup',{token:inviteRaw,password:adminPw})]);
   assert.deepEqual(races.map(r=>r.status).sort(),[200,400]);
   assert.equal((await dispatch(service,'/api/auth/complete-setup',{token:inviteRaw,password:adminPw})).status,400);
   adminRaw=await signIn(service,'admin@example.test',adminPw);assert.equal((await service.getSession(req('GET','/api/auth/me',undefined,adminRaw))).user.role,'admin');
   assert.equal((await service.getSession(req('GET','/api/auth/me',undefined,owner))).authenticated,true);
  });
  await t.test('Administrator may edit content but cannot manage accounts or forge role',async()=>{
   assert.equal((await service.authorizeAdmin(req('GET','/api/admin/content',undefined,adminRaw))).id,`account:${adminId}`);
   assert.equal((await dispatch(service,'/api/auth/accounts',undefined,adminRaw)).status,403);
   assert.equal((await dispatch(service,'/api/auth/accounts',{action:'reset',id:'account:42',currentPassword:adminPw},adminRaw)).status,403);
   assert.equal((await dispatch(service,'/api/auth/accounts',{action:'reset',id:`account:${adminId}`,currentPassword:ownerPw,actor:'account:42'},owner)).status,400);
  });
  await t.test('duplicate normalized email is rejected without a new account',async()=>{
   const r=await dispatch(service,'/api/auth/accounts',{action:'invite',name:'Duplicate',email:' ADMIN@example.test ',role:'admin',currentPassword:ownerPw},owner);assert.equal(r.status,409);
  });
  let resetOne,resetTwo;
  await t.test('replacement reset invalidates earlier link; expiry and weak passwords fail',async()=>{
   const issue=()=>dispatch(service,'/api/auth/accounts',{action:'reset',id:`account:${adminId}`,currentPassword:ownerPw},owner);
   resetOne=new URL((await issue()).body.setupUrl).hash.slice(7);resetTwo=new URL((await issue()).body.setupUrl).hash.slice(7);
   assert.equal((await dispatch(service,'/api/auth/complete-setup',{token:resetOne,password:adminPw})).status,400);
   await pool.execute('UPDATE admin_account_tokens SET expires_ms = 0 WHERE account_id = ?',[adminId]);assert.equal((await dispatch(service,'/api/auth/complete-setup',{token:resetTwo,password:adminPw})).status,400);
   resetTwo=new URL((await issue()).body.setupUrl).hash.slice(7);
   assert.equal((await service.getSession(req('GET','/api/auth/me',undefined,adminRaw))).authenticated,true);
  });
  const newPw=password();
  await t.test('reset revokes old sessions and old password; new credentials work',async()=>{
   assert.equal((await dispatch(service,'/api/auth/complete-setup',{token:resetTwo,password:newPw})).status,200);
   assert.equal(await service.authorizeAdmin(req('GET','/api/admin/content',undefined,adminRaw)),null);
   await assert.rejects(()=>service.login(req('POST','/api/auth/login',{email:'admin@example.test',password:adminPw})),e=>e.status===401);
   adminRaw=await signIn(service,'admin@example.test',newPw);
  });
  const changedPw=password();
  await t.test('own password change requires confirmation, clears cookie and revokes session',async()=>{
   assert.equal((await dispatch(service,'/api/auth/change-password',{currentPassword:'wrong',password:changedPw},adminRaw)).status,401);
   const r=await dispatch(service,'/api/auth/change-password',{currentPassword:newPw,password:changedPw},adminRaw);assert.equal(r.status,200);assert.match(r.headers['set-cookie'],/Max-Age=0/);
   assert.equal(await service.authorizeAdmin(req('GET','/api/admin/content',undefined,adminRaw)),null);adminRaw=await signIn(service,'admin@example.test',changedPw);
  });
  await t.test('deactivation cancels sessions/links; reactivation never revives them',async()=>{
   await dispatch(service,'/api/auth/accounts',{action:'reset',id:`account:${adminId}`,currentPassword:ownerPw},owner);
   assert.equal((await dispatch(service,'/api/auth/accounts',{action:'deactivate',id:`account:${adminId}`,currentPassword:ownerPw},owner)).status,200);
   assert.equal(await service.authorizeAdmin(req('GET','/api/admin/content',undefined,adminRaw)),null);
   const [[count]]=await pool.execute('SELECT COUNT(*) AS count FROM admin_account_tokens WHERE account_id = ?',[adminId]);assert.equal(Number(count.count),0);
   assert.equal((await dispatch(service,'/api/auth/accounts',{action:'reactivate',id:`account:${adminId}`,currentPassword:ownerPw},owner)).status,200);
   assert.equal(await service.authorizeAdmin(req('GET','/api/admin/content',undefined,adminRaw)),null);adminRaw=await signIn(service,'admin@example.test',changedPw);
  });
  await t.test('stale password cannot create a session after concurrent reset',async()=>{
   await assert.rejects(()=>createSession({pool,accountId:adminId,expiresAt:new Date(Date.now()+3600000),expectedPasswordHash:'stale-hash'}));
  });
  await t.test('audit-write failure rolls back deactivation and session revocation',async()=>{
   const failingPool={async getConnection(){const c=await pool.getConnection();return {beginTransaction:()=>c.beginTransaction(),commit:()=>c.commit(),rollback:()=>c.rollback(),release:()=>c.release(),async execute(sql,params){if(sql.startsWith('INSERT INTO admin_account_audit'))throw Error('injected-audit-failure');return c.execute(sql,params);}};}};
   await assert.rejects(()=>createAccountManagement(()=>failingPool).manage(owner,{action:'deactivate',id:`account:${adminId}`,currentPassword:ownerPw},origin),/injected-audit-failure/);
   const [[a]]=await pool.execute('SELECT disabled FROM admin_accounts WHERE id = ?',[adminId]);assert.equal(Number(a.disabled),0);
   assert.equal((await service.getSession(req('GET','/api/auth/me',undefined,adminRaw))).authenticated,true);
  });
  await t.test('two Owners cannot concurrently remove the final Owner',async()=>{
   const r=await dispatch(service,'/api/auth/accounts',{action:'invite',name:'Second Owner',email:'owner2@example.test',role:'owner',currentPassword:ownerPw},owner);assert.equal(r.status,200);
   const pw=password(),token=new URL(r.body.setupUrl).hash.slice(7);await dispatch(service,'/api/auth/complete-setup',{token,password:pw});secondOwner=await signIn(service,'owner2@example.test',pw);
   const me=await service.getSession(req('GET','/api/auth/me',undefined,secondOwner));
   const results=await Promise.all([dispatch(service,'/api/auth/accounts',{action:'deactivate',id:me.user.id,currentPassword:ownerPw},owner),dispatch(service,'/api/auth/accounts',{action:'deactivate',id:'account:42',currentPassword:pw},secondOwner)]);
   assert.equal(results.filter(r=>r.status===200).length,1);
   const [[count]]=await pool.execute("SELECT COUNT(*) AS count FROM admin_accounts a JOIN admin_account_profiles p ON p.account_id = a.id WHERE a.disabled=FALSE AND p.activated=TRUE AND p.access_role='owner'");assert.ok(Number(count.count)>=1);
  });
  await t.test('trusted recovery retains ID, records audit and revokes all old sessions',async()=>{
   const pw=password();await createAccountManagement(()=>pool).recover('owner@example.test',pw);owner=await signIn(service,'owner@example.test',pw);
   assert.equal((await service.getSession(req('GET','/api/auth/me',undefined,owner))).user.id,'account:42');
   const [[a]]=await pool.execute('SELECT password_hash FROM admin_accounts WHERE id=42');assert.ok(await verifyPassword(pw,a.password_hash));
   const [[event]]=await pool.execute("SELECT action FROM admin_account_audit WHERE actor_id='site-operator' ORDER BY id DESC LIMIT 1");assert.equal(event.action,'owner recovery');
  });
  await t.test('bootstrap remains a no-op and cannot replace or re-enable an existing account',async()=>{
   assert.deepEqual(await createIfMissing({pool,email:'owner@example.test',passwordHash:'unused'}),{created:false,reason:'exists'});
   await assert.rejects(()=>createIfMissing({pool,email:'other@example.test',passwordHash:'unused'}),/already exists/);
  });
  await t.test('missing profile fails closed for sign-in, sessions and content authorization',async()=>{
   await pool.execute('DELETE FROM admin_account_profiles WHERE account_id = ?',[adminId]);
   assert.equal(await service.authorizeAdmin(req('GET','/api/admin/content',undefined,adminRaw)),null);
   await assert.rejects(()=>service.login(req('POST','/api/auth/login',{email:'admin@example.test',password:changedPw})),e=>e.status===401);
  });
 } finally {if(service)await service.close();if(pool)await pool.end();await admin.query('DROP DATABASE `'+database+'`');await admin.end();}
});
