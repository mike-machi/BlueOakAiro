// Explicit local-only acceptance harness. Never uses app DB_* configuration or live accounts.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { randomBytes } from 'node:crypto';
import mysql from 'mysql2/promise';
import { chromium } from 'playwright';
import { migrate } from '../server/mysql/migrate.mjs';
import { hashPassword } from '../server/password.mjs';
import { createAuthService } from '../server/auth-service.mjs';
import { createAuthRoutes } from '../server/auth-routes.mjs';
import { createContentApi } from '../server/content-api.mjs';
const socket=process.env.BLUEOAK_ISOLATED_MYSQL_SOCKET;
assert.equal(socket,'/tmp/blueoak-mysql8-run/mysql.sock','Requires the explicit disposable local test socket.');
const database='blueoak_admin_isolated_'+randomBytes(6).toString('hex');
const admin=await mysql.createConnection({socketPath:socket,user:'root'});
let pool,service,server,browser;
const pw=()=>`Browser-${randomBytes(16).toString('hex')}-Aa1!`;
const ownerPw=pw(),memberPw=pw(),changedPw=pw();
try {
 await admin.query('CREATE DATABASE `'+database+'` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
 pool=mysql.createPool({socketPath:socket,user:'root',database,timezone:'Z',dateStrings:true});await migrate(pool);
 // Simulate a pre-existing legacy identity at ID42, not an ID1 assumption.
 await pool.execute('INSERT INTO admin_accounts (id,singleton_guard,email,password_hash) VALUES (42,0,?,?)',['browser-owner@example.test',await hashPassword(ownerPw)]);
 await pool.execute("INSERT INTO admin_account_profiles (account_id,display_name,access_role,activated) VALUES (42,'Browser owner','owner',TRUE)");
 const dist=resolve('dist');let handleAuth,handleContent;
 const types={'.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.jpg':'image/jpeg','.webp':'image/webp'};
 server=createServer(async(req,res)=>{
  try {
   const path=new URL(req.url,'http://localhost').pathname;
   if(await handleAuth(req,res,path))return;
   if(await handleContent(req,res,path))return;
   if(path.startsWith('/api/')){res.writeHead(404,{'Content-Type':'application/json'});res.end('{"error":{"code":"NOT_FOUND"}}');return;}
   let file=resolve(dist,'.'+decodeURIComponent(path));if(!file.startsWith(dist+sep)){res.writeHead(403);res.end();return;}
   let data;try{data=await readFile(file);}catch{file=resolve(dist,'index.html');data=await readFile(file);}
   res.writeHead(200,{'Content-Type':types[extname(file)]||'text/html; charset=utf-8'});res.end(data);
  }catch{if(!res.headersSent)res.writeHead(503,{'Content-Type':'application/json'});res.end('{"error":{"code":"TEST_SERVICE_UNAVAILABLE"}}');}
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin=`http://localhost:${server.address().port}`;
 const env={APP_ORIGIN:origin,ADMIN_AUTH_MODE:'password',AUTH_IP_MAX_ATTEMPTS:'500',CONTENT_SOURCE:'bundled'};
 service=createAuthService({env,pool});handleAuth=createAuthRoutes({authService:service,logger:{error(){}}});handleContent=createContentApi({env,authorize:service.authorizeAdmin,logger:{error(){}}});
 browser=await chromium.launch({headless:true,args:['--no-sandbox']});const errors=[];
 const ownerContext=await browser.newContext();const owner=await ownerContext.newPage();owner.on('pageerror',e=>errors.push(e.message));
 async function login(page,email,password){await page.goto(origin+'/admin/login');await page.getByLabel('Email address',{exact:true}).fill(email);await page.getByLabel('Password',{exact:true}).fill(password);await page.getByRole('button',{name:'Sign in',exact:true}).click();await page.waitForURL(origin+'/admin');}
 await login(owner,'browser-owner@example.test',ownerPw);await owner.getByRole('link',{name:'Administrators',exact:true}).click();await owner.getByRole('heading',{name:'Administrators',exact:true}).waitFor();
 await owner.getByRole('button',{name:'Add administrator',exact:true}).click();await owner.getByLabel('Name',{exact:true}).fill('Browser Administrator');await owner.getByLabel('Email',{exact:true}).fill('browser-admin@example.test');await owner.getByLabel('Your current password',{exact:true}).fill(ownerPw);await owner.getByRole('button',{name:'Create setup link',exact:true}).click();
 await owner.locator('#private-setup-link').waitFor();const setupUrl=await owner.locator('#private-setup-link').inputValue();assert.ok(setupUrl.startsWith(origin+'/admin/account-setup#token='));
 console.log('PASS Owner signs in through existing login and issues a private invitation.');
 const memberContext=await browser.newContext();const member=await memberContext.newPage();member.on('pageerror',e=>errors.push(e.message));await member.goto(setupUrl);await member.getByRole('heading',{name:'Set your password',exact:true}).waitFor();assert.equal(new URL(member.url()).hash,'');
 await member.getByLabel('New password',{exact:true}).fill(memberPw);await member.getByLabel('Confirm password',{exact:true}).fill(memberPw);await member.getByRole('button',{name:'Set password',exact:true}).click();await member.getByRole('heading',{name:'Your password is ready',exact:true}).waitFor();
 await login(member,'browser-admin@example.test',memberPw);assert.equal(await member.getByRole('link',{name:'Administrators',exact:true}).count(),0);
 await member.goto(origin+'/admin/administrators');await member.getByRole('heading',{name:'Owner access required',exact:true}).waitFor();
 const forbidden=await memberContext.request.get(origin+'/api/auth/accounts',{headers:{'X-Requested-With':'XMLHttpRequest'}});assert.equal(forbidden.status(),403);
 console.log('PASS Single-use setup removes the URL fragment; Administrator signs in separately and cannot manage accounts.');
 await member.getByRole('link',{name:'My password',exact:true}).click();await member.getByLabel('Current password',{exact:true}).fill(memberPw);await member.getByLabel('New password',{exact:true}).fill(changedPw);await member.getByLabel('Confirm new password',{exact:true}).fill(changedPw);await member.getByRole('button',{name:'Change password & sign out',exact:true}).click();await member.waitForURL(origin+'/admin/login');
 const signedOut=await memberContext.request.get(origin+'/api/auth/me',{headers:{'X-Requested-With':'XMLHttpRequest'}});assert.equal((await signedOut.json()).authenticated,false);await login(member,'browser-admin@example.test',changedPw);
 console.log('PASS Password change uses the hosted API, clears the cookie, and requires a fresh sign-in.');
 await owner.getByRole('button',{name:'Hide link',exact:true}).click();await owner.getByRole('button',{name:'Refresh',exact:true}).click();const account=owner.locator('.admin-account-row').filter({hasText:'browser-admin@example.test'});await account.getByRole('button',{name:'Deactivate',exact:true}).click();await owner.getByLabel('Your current password',{exact:true}).fill(ownerPw);await owner.getByRole('button',{name:'Confirm deactivation',exact:true}).click();await account.getByRole('button',{name:'Reactivate',exact:true}).waitFor();
 const replay=await memberContext.request.get(origin+'/api/auth/me',{headers:{'X-Requested-With':'XMLHttpRequest'}});assert.equal((await replay.json()).authenticated,false);
 await member.goto(origin+'/admin');await member.waitForURL(origin+'/admin/login');
 await owner.setViewportSize({width:390,height:844});assert.ok(await owner.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1));
 await owner.screenshot({path:'../evidence/accounts-mobile.png',fullPage:true});
 console.log('PASS Deactivation revokes the peer session; mobile account controls fit without horizontal overflow.');
 await owner.goto(origin+'/definitely-not-a-school-page');await owner.getByRole('heading',{name:'Page not found',exact:true}).waitFor();await owner.getByRole('link',{name:'Go to homepage',exact:true}).waitFor();await owner.getByRole('link',{name:'Contact us',exact:true}).last().waitFor();assert.deepEqual(errors,[]);
 console.log('PASS Existing catch-all shows the corrected not-found screen; no browser runtime errors.');
} finally {if(browser)await browser.close();if(server){server.closeAllConnections();await new Promise(r=>server.close(r));}if(service)await service.close();if(pool)await pool.end();await admin.query('DROP DATABASE `'+database+'`');await admin.end();}
