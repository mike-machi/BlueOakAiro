// Hosted synthetic browser acceptance: no live network, SQL or credentials.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { Readable } from 'node:stream';
import { mkdir,readFile,writeFile } from 'node:fs/promises';
import { readFileSync,existsSync } from 'node:fs';
import { resolve,extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createMysqlRepository } from '../server/mysql/repository.mjs';
import { createContentApi } from '../server/content-api.mjs';
import { ContentError } from '../server/content-model.mjs';
import { fakeMysqlPool,fixture } from './helpers/fake-mysql.mjs';
const checks=[],check=label=>{checks.push(label);console.log('PASS '+label);};
const pool=fakeMysqlPool(),repo=createMysqlRepository({PHOTO_UPLOADS_ENABLED:'true'},pool),f=fixture(),actorId='synthetic-setup';
f.staff[0].image='';
let staff=await repo.saveSectionDraft('staff',{categories:f.categories,staff:f.staff},{actorId,expectedRevision:0});
staff=await repo.publishSection('staff',{actorId,expectedRevision:staff.revision});
let news=await repo.saveSectionDraft('announcements',{announcements:f.announcements},{actorId,expectedRevision:0});
news=await repo.publishSection('announcements',{actorId,expectedRevision:news.revision});
news.announcements[0].title='Unpublished announcement';
await repo.saveSectionDraft('announcements',news,{actorId,expectedRevision:news.revision});
const before=pool.inspect(),env={CONTENT_SOURCE:'bundled',PHOTO_UPLOADS_ENABLED:'true',STAFF_CONTENT_ENABLED:'true',ANNOUNCEMENTS_CONTENT_ENABLED:'true',PUBLIC_STAFF_ENABLED:'true',PUBLIC_ANNOUNCEMENTS_ENABLED:'true'};
// Hosted-compatible synthetic transport, matching the accepted Council browser harness.
// No listener, network, auth credential or live database. The existing auth stack is not modified.
const base='https://sections.synthetic.test';env.APP_ORIGIN=base;
let failStaff=false;
const verifiedRequests=new WeakSet();
const repository={...repo,readSectionPublic:section=>{if(failStaff&&section==='staff')throw new ContentError(503,'SYNTHETIC_OUTAGE','Staff service temporarily unavailable.');return repo.readSectionPublic(section);}};
const api=createContentApi({env,repository,authorize:async req=>verifiedRequests.has(req)?{id:'verified-synthetic-admin',permissions:['content:read','content:write','content:publish']}:null,logger:{error(){}}});
async function invoke(path,method='GET',body,headers={},authenticated=false){
  const req=Readable.from(body?[Buffer.from(body)]:[]);Object.assign(req,{method,url:path,headers:{...headers,origin:base},socket:{remoteAddress:'synthetic-browser'}});
  if(authenticated)verifiedRequests.add(req);
  const res={status:404,headers:{},writeHead(status,headers){this.status=status;this.headers=headers;},end(body){this.body=Buffer.from(body||'');}};
  assert.equal(await api(req,res,path),true);return res;
}
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const context=await browser.newContext({viewport:{width:1440,height:1000}}),visitor=await browser.newContext({viewport:{width:1440,height:1000}});
const page=await context.newPage(),publicPage=await visitor.newPage(),errors=[];
for(const p of [page,publicPage]){p.setDefaultTimeout(20000);p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());}
const dist=resolve(fileURLToPath(new URL('../dist/',import.meta.url)));
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.woff2':'font/woff2'};
for(const [c,authenticated] of [[context,true],[visitor,false]])await c.route('**/*',async route=>{
  const request=route.request(),url=new URL(request.url());if(url.origin!==base)return route.abort();
  if(url.pathname==='/api/auth/me')return route.fulfill({contentType:'application/json',body:JSON.stringify({authenticated,email:authenticated?'synthetic-editor@example.org':null})});
  if(url.pathname.startsWith('/api/')){const res=await invoke(url.pathname,request.method(),request.postData(),request.headers(),authenticated);return route.fulfill({status:res.status,headers:res.headers,body:res.body});}
  const candidate=resolve(dist,'.'+decodeURIComponent(url.pathname));const file=candidate.startsWith(dist+'/')&&existsSync(candidate)&&extname(candidate)?candidate:resolve(dist,'index.html');
  return route.fulfill({contentType:mime[extname(file)]||'application/octet-stream',body:readFileSync(file)});
});
const evidence=process.env.SECTION_BROWSER_EVIDENCE||'test-results/sections';await mkdir(evidence,{recursive:true});
async function waitText(text){await page.getByText(text,{exact:false}).first().waitFor();}
async function publish(label){await page.getByRole('button',{name:`Publish ${label}`,exact:true}).click();await page.getByRole('dialog').getByRole('button',{name:'Confirm publish',exact:true}).click();await page.getByRole('dialog').waitFor({state:'hidden'});await waitText('Section published in MySQL.');}
async function fits(){assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);}
try {
  assert.equal((await invoke('/api/admin/sections/staff/snapshot')).status,401);check('Unauthenticated section drafts remain private');
  await page.goto(base+'/admin/staff');
  await page.getByRole('heading',{name:'Faculty & Staff · MySQL',exact:true}).waitFor();await fits();check('Hosted verified session and automatic MySQL Staff loading');
  await page.getByRole('button',{name:'Edit',exact:true}).first().click();await page.getByLabel('Full name *',{exact:true}).fill('Synthetic Staff Update');
  assert.equal(await page.getByRole('button',{name:'Save drafts',exact:true}).isDisabled(),true);check('Open record forms lock section saving and publication');
  const png=await sharp({create:{width:80,height:100,channels:3,background:'#355764'}}).png().toBuffer();
  await page.getByLabel('Choose a photo',{exact:true}).setInputFiles({name:'synthetic-portrait.png',mimeType:'image/png',buffer:png});
  await page.getByRole('button',{name:'Use this photo',exact:true}).click();await waitText('Photo stored privately.');
  const photoPath='/api/public/photos/'+pool.inspect().tables.photo_assets.at(-1).id;
  assert.equal(await page.evaluate(async path=>(await fetch(path,{method:'HEAD'})).status,photoPath),404);check('Uploaded Staff photo remains private before section publication');
  await page.getByRole('button',{name:'Add changes to workspace',exact:true}).click();
  assert.equal(await page.getByRole('button',{name:'Publish Faculty & Staff',exact:true}).isDisabled(),true);
  await page.getByRole('button',{name:'Save drafts',exact:true}).click();await waitText('Drafts saved in MySQL.');
  await publicPage.goto(base+'/about/faculty-staff');await publicPage.getByText('Jane Example',{exact:true}).first().waitFor();assert.equal(await publicPage.getByText('Synthetic Staff Update',{exact:true}).count(),0);check('Saved Staff drafts do not leak to a signed-out browser');
  await publish('Faculty & Staff');await publicPage.reload();await publicPage.getByText('Synthetic Staff Update',{exact:true}).first().waitFor();
  assert.equal((await repo.readSectionPublic('announcements')).announcements[0].title,'Welcome families');check('Staff publication is visible signed out and does not publish pending Announcements');
  assert.equal(await page.evaluate(async path=>(await fetch(path,{method:'HEAD'})).status,photoPath),200);
  await page.getByRole('button',{name:'Edit',exact:true}).first().click();await page.getByRole('button',{name:'Remove photo from draft',exact:true}).click();
  await page.getByRole('button',{name:'Add changes to workspace',exact:true}).click();await page.getByRole('button',{name:'Save drafts',exact:true}).click();await waitText('Drafts saved in MySQL.');
  assert.equal(await page.evaluate(async path=>(await fetch(path,{method:'HEAD'})).status,photoPath),200);
  await publish('Faculty & Staff');assert.equal(await page.evaluate(async path=>(await fetch(path,{method:'HEAD'})).status,photoPath),404);check('Staff photo publication and removal respect the saved publication boundary');
  staff=await repo.readSectionDraft('staff');staff.staff[0].name='Private future Staff';await repo.saveSectionDraft('staff',staff,{actorId,expectedRevision:staff.revision});
  await page.goto(base+'/admin/announcements');await page.getByRole('heading',{name:'News & Announcements · MySQL',exact:true}).waitFor();await page.getByRole('button',{name:'Edit',exact:true}).first().click();
  await page.getByLabel('Title *',{exact:true}).fill('Synthetic announcement update');await page.getByRole('button',{name:'Add changes to workspace',exact:true}).click();await page.getByRole('button',{name:'Save drafts',exact:true}).click();await waitText('Drafts saved in MySQL.');
  assert.equal((await repo.readSectionPublic('announcements')).announcements[0].title,'Welcome families');await publish('News & Announcements');
  await publicPage.goto(base+'/');await publicPage.getByText('Synthetic announcement update',{exact:true}).first().waitFor();assert.equal((await repo.readSectionPublic('staff')).staff[0].name,'Synthetic Staff Update');check('Announcements publish independently and preserve pending Staff drafts');
  await page.setViewportSize({width:390,height:844});await fits();await page.screenshot({path:evidence+'/announcements-mobile.png',fullPage:true});check('Mobile announcement controls fit a 390px viewport');
  await page.goto(base+'/admin/staff');await page.getByRole('heading',{name:'Faculty & Staff · MySQL',exact:true}).waitFor();
  staff=await repo.readSectionDraft('staff');staff.staff[0].title='A newer administrator edit';await repo.saveSectionDraft('staff',staff,{actorId,expectedRevision:staff.revision});
  await page.getByRole('button',{name:'Edit',exact:true}).first().click();await page.getByLabel('Full name *',{exact:true}).fill('Preserve my conflicting edit');await page.getByRole('button',{name:'Add changes to workspace',exact:true}).click();await page.getByRole('button',{name:'Save drafts',exact:true}).click();await page.getByRole('alert').filter({hasText:'This section changed.'}).waitFor();
  assert.equal(await page.getByRole('button',{name:'Save drafts',exact:true}).isDisabled(),true);assert.equal(await page.getByRole('button',{name:'Publish Faculty & Staff',exact:true}).isDisabled(),true);
  const downloadPromise=page.waitForEvent('download');await page.getByRole('button',{name:'Download section backup',exact:true}).click();const download=await downloadPromise;
  const backup=JSON.parse(await readFile(await download.path(),'utf8'));assert.equal(backup.data.staff[0].name,'Preserve my conflicting edit');check('Revision conflict preserves local changes, blocks blind retries and permits a real backup download');
  await page.getByRole('button',{name:'Reload drafts',exact:true}).click();await page.getByRole('dialog').getByRole('button',{name:'Cancel',exact:true}).click();assert.equal(await page.getByText('Preserve my conflicting edit',{exact:true}).count(),1);
  await page.getByRole('button',{name:'Reload drafts',exact:true}).click();await page.getByRole('dialog').getByRole('button',{name:'Reload drafts',exact:true}).click();await waitText('Saved section drafts loaded.');check('Reload requires confirmation and restores the current MySQL revision');
  await fits();await page.screenshot({path:evidence+'/staff-mobile.png',fullPage:true});await page.setViewportSize({width:1440,height:1000});await page.screenshot({path:evidence+'/staff-desktop.png',fullPage:true});
  failStaff=true;await publicPage.goto(base+'/about/faculty-staff');await publicPage.getByRole('alert').filter({hasText:'Staff service temporarily unavailable.'}).waitFor();
  await publicPage.goto(base+'/');await publicPage.getByText('Synthetic announcement update',{exact:true}).first().waitFor();check('Staff outage fails closed without breaking public Announcements');
  assert.deepEqual(pool.inspect().state,before.state);assert.deepEqual(pool.inspect().councilState,before.councilState);assert.deepEqual(errors,[]);check('Legacy content and Council pointers are unchanged; no browser runtime errors');
  await writeFile(evidence+'/RESULTS.json',JSON.stringify({synthetic:true,checks,errors},null,2));console.log(`${checks.length} browser checks passed`);
} finally {await browser.close();}
