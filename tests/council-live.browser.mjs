// Real built UI + real API/repository, synthetic transactional MySQL fake only.
// All external requests blocked. No live site, credentials, listeners, or database.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {Readable} from 'node:stream';
import {readFileSync,existsSync,mkdirSync,writeFileSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
import sharp from 'sharp';
import {createContentApi} from '../server/content-api.mjs';
import {createMysqlRepository} from '../server/mysql/repository.mjs';
import {fakeMysqlPool} from './helpers/fake-mysql-batch1.mjs';
const projectRoot=fileURLToPath(new URL('../',import.meta.url));
const dir=resolve(projectRoot,'test-results/council-live')+'/',dist=resolve(projectRoot,'dist'),origin='https://school.test';
const env={CONTENT_SOURCE:'bundled',APP_ORIGIN:origin,COUNCIL_MEMBERSHIP_ENABLED:'true',PUBLIC_COUNCILS_ENABLED:'true',PHOTO_UPLOADS_ENABLED:'true'};
const actorId='synthetic-browser-admin',opts=expectedRevision=>({expectedRevision,actorId});
const meta=id=>({id,status:'draft',reviewed:true,review_note:'',source_url:''});
const fixture=()=>({people:[1,2].map(n=>({...meta('person-'+n),display_name:'Synthetic Member '+n,public_email:'',bio:'',image:'',imageAlt:''})),positions:[1,2].map(n=>({...meta('seat-'+n),committee_key:n===1?'bocc':'bofc',section:'members',role:n===1?'Chair':'Treasurer',representation:'Parent',grade_label:'',classroom_label:'',teacher_label:'',sort_order:0,show_vacancy:false})),appointments:[1,2].map(n=>({...meta('app-'+n),person_id:'person-'+n,position_id:'seat-'+n,term_start:'',term_end:'2028-08',nominated:'',school_year:'',note:'',email_override:'',show_email:false,show_photo:false}))});
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2'};
const results=[];mkdirSync(dir+'screenshots',{recursive:true});
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
try{
 for(const width of [1440,390]){
  const pool=fakeMysqlPool(),repository=createMysqlRepository(env,pool);let seed=await repository.reconcileCouncilDraft(fixture(),opts(0));await repository.publishCouncil(opts(seed.revision));
  const calls=[],errors=[];let interrupt=false;
  const api=createContentApi({env,repository,authorize:async()=>({id:actorId,permissions:['content:read','content:write','content:publish']}),logger:{error(){}}});
  const context=await browser.newContext({viewport:{width,height:1000},acceptDownloads:true});const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',async route=>{
   const request=route.request(),u=new URL(request.url());if(u.origin!==origin)return route.abort();
   if(u.pathname.startsWith('/api/')){
    calls.push({path:u.pathname,method:request.method()});
    if(u.pathname==='/api/auth/me')return route.fulfill({contentType:'application/json',body:JSON.stringify({authenticated:true,email:'synthetic@example.org'})});
    const req=Readable.from(request.postData()?[Buffer.from(request.postData())]:[]);Object.assign(req,{method:request.method(),url:u.pathname+u.search,headers:{...request.headers(),origin},socket:{remoteAddress:'synthetic-browser'}});
    let status=404,headers={},body=Buffer.from('{}');const res={headersSent:false,destroyed:false,writeHead(s,h){status=s;headers=h;this.headersSent=true;},end(b){body=Buffer.from(b||'');}};
    const handled=await api(req,res,u.pathname);assert.ok(handled,'Unhandled synthetic API '+u.pathname);
    if(interrupt&&u.pathname.endsWith('/update-live')){interrupt=false;return route.abort('failed');}
    return route.fulfill({status,headers,body});
   }
   const file=resolve(dist,'.'+decodeURIComponent(u.pathname));const asset=file.startsWith(dist+'/')&&existsSync(file)&&extname(file)?file:resolve(dist,'index.html');
   return route.fulfill({contentType:mime[extname(asset)]||'application/octet-stream',body:readFileSync(asset)});
  });
  const writes=()=>calls.filter(c=>c.method!=='GET');
  const updates=()=>calls.filter(c=>c.path.endsWith('/update-live'));
  const pass=name=>results.push({width,check:name,status:'PASS'});
  const editChair=()=>page.getByRole('button',{name:'Edit Chair — Blue Oak Charter Council',exact:true}).click();
  const save=()=>page.getByRole('button',{name:'Save and update website',exact:true}).click();
  const waitSaved=()=>page.getByRole('status').filter({hasText:'Council role saved and the public website updated.'}).waitFor();
  await page.goto(origin+'/admin/councils');await page.locator('.council-record').first().waitFor();assert.equal(await page.locator('.council-record').count(),2);assert.equal(writes().length,0);
  assert.equal(await page.getByRole('button',{name:'Save council drafts',exact:true}).count(),0);assert.equal(await page.getByRole('button',{name:'Publish saved council snapshot',exact:true}).count(),0);pass('automatic publication read; no forced draft buttons or writes');
  // Label text can vary in councilNames; locate using the stable role and council card.
  const chairEdit=()=>page.locator('.council-record').filter({has:page.getByRole('heading',{name:'Chair',exact:true})}).getByRole('button',{name:/^Edit /}).click();
  await chairEdit();await page.locator('#role-member-name').fill('Cancelled Synthetic');await page.getByRole('button',{name:'Cancel',exact:true}).click();assert.equal(writes().length,0);assert.equal(await page.locator('.council-record').filter({hasText:'Cancelled Synthetic'}).count(),0);pass('typing and cancellation leave records unchanged');
  await chairEdit();await page.locator('#role-member-name').fill('Updated Synthetic');await save();await waitSaved();assert.equal(updates().length,1);assert.equal((await repository.readCouncilPublication()).people[0].display_name,'Updated Synthetic');pass('single POST saves and publishes selected role');
  await page.getByRole('button',{name:'Add role',exact:true}).first().click();await page.locator('#role-label').fill('Synthetic Extra Role');await page.locator('#role-member-name').fill('Synthetic Extra Member');await save();await waitSaved();assert.equal(updates().length,2);assert.equal(await page.locator('.council-record').count(),3);pass('add role and member in one live save');
  // A concurrent bulk draft must produce a conflict, keep typed entries, and remain private.
  let draft=await repository.readCouncilDraft();draft.people[1].display_name='PRIVATE_PENDING_SYNTHETIC';await repository.saveCouncilDraft(draft,opts(draft.revision));
  await chairEdit();await page.locator('#role-member-name').fill('Conflict Entry Kept');await save();await page.getByRole('alert').filter({hasText:'Council membership changed since'}).waitFor();assert.equal(await page.locator('#role-member-name').inputValue(),'Conflict Entry Kept');assert.equal((await repository.readCouncilPublication()).people[0].display_name,'Updated Synthetic');
  const downloadPromise=page.waitForEvent('download');await page.getByRole('button',{name:'Download this edit',exact:true}).click();const download=await downloadPromise;assert.equal(download.suggestedFilename(),'council-role-edit-recovery.json');assert.equal(JSON.parse(readFileSync(await download.path(),'utf8')).editor.person.display_name,'Conflict Entry Kept');pass('conflict preserves form and downloadable recovery');
  await page.getByRole('button',{name:'Cancel',exact:true}).click();await page.getByRole('button',{name:'Refresh roster',exact:true}).click();await page.locator('.council-record').filter({hasText:'Updated Synthetic'}).waitFor();
  // Photo upload is private until the role save, and is not uploaded twice.
  await chairEdit();const image=await sharp({create:{width:120,height:120,channels:3,background:'#668077'}}).png().toBuffer();await page.getByLabel('Choose a photo',{exact:true}).setInputFiles({name:'synthetic-portrait.png',mimeType:'image/png',buffer:image});await page.getByRole('button',{name:'Use this photo',exact:true}).click();await page.getByRole('status').filter({hasText:'Photo stored privately.'}).waitFor();assert.equal((await repository.readCouncilPublication()).people[0].image,'');await page.getByLabel('Show photo on this role’s public card',{exact:true}).check();const beforePhoto=updates().length;await save();await waitSaved();assert.equal(updates().length,beforePhoto+1);assert.match((await repository.readCouncilPublication()).people[0].image,/^\/api\/public\/photos\//);assert.equal(calls.filter(c=>c.path==='/api/admin/photos'&&c.method==='POST').length,1);pass('photo selection/upload stays private until one live save');
  assert.equal((await repository.readCouncilDraft()).people[1].display_name,'PRIVATE_PENDING_SYNTHETIC');assert.equal((await repository.readCouncilPublication()).people[1].display_name,'Synthetic Member 2');pass('unrelated pending draft survives live edit without publication');
  await page.getByRole('button',{name:'Bulk roster tools',exact:true}).click();await page.getByRole('button',{name:'Save council drafts',exact:true}).waitFor();await page.getByRole('button',{name:'Preview prepared roster import',exact:true}).waitFor();const countBeforeBulk=writes().length;await chairEdit();await page.locator('#role-member-name').fill('Unsaved Bulk Entry');await page.getByRole('button',{name:'Done',exact:true}).click();assert.equal(writes().length,countBeforeBulk);await page.getByRole('button',{name:'Return to current roster',exact:true}).click();const discard=page.getByRole('dialog',{name:'Replace unsaved bulk edits?',exact:true});await discard.waitFor();await discard.getByRole('button',{name:'Cancel',exact:true}).click();assert.equal(await page.locator('.council-record').filter({hasText:'Unsaved Bulk Entry'}).count(),1);await page.getByRole('button',{name:'Return to current roster',exact:true}).click();await discard.getByRole('button',{name:'Return to current roster',exact:true}).click();await page.getByRole('button',{name:'Refresh roster',exact:true}).waitFor();assert.equal(writes().length,countBeforeBulk);pass('bulk tools stay explicit; Done/return/cancel do not publish');
  // Simulate a committed write whose HTTP response is lost: UI must not claim success.
  await chairEdit();await page.locator('#role-member-name').fill('Synthetic Response Lost');interrupt=true;await save();await page.getByRole('alert').filter({hasText:'Unable to reach the content service.'}).waitFor();assert.equal(await page.locator('#role-member-name').inputValue(),'Synthetic Response Lost');assert.equal((await repository.readCouncilPublication()).people[0].display_name,'Synthetic Response Lost');assert.equal(await page.getByRole('button',{name:'Download this edit',exact:true}).isVisible(),true);pass('lost response retains edit without falsely confirming outcome');
  await page.getByRole('button',{name:'Cancel',exact:true}).click();await page.getByRole('button',{name:'Refresh roster',exact:true}).click();await page.locator('.council-record').filter({hasText:'Synthetic Response Lost'}).waitFor();
  // Archiving requires confirmation and preserves all membership history.
  const chair=page.locator('.council-record').filter({has:page.getByRole('heading',{name:'Chair',exact:true})});const preArchive=updates().length;await chair.getByRole('button',{name:/^Archive /}).click();const confirm=page.getByRole('dialog',{name:'Archive this role?',exact:true});await confirm.waitFor();assert.equal(updates().length,preArchive);await confirm.getByRole('button',{name:'Cancel',exact:true}).click();assert.equal(updates().length,preArchive);await chair.getByRole('button',{name:/^Archive /}).click();await confirm.getByRole('button',{name:'Archive role and update website',exact:true}).click();await confirm.waitFor({state:'hidden'});assert.equal(updates().length,preArchive+1);assert.ok(!(await repository.readCouncilPublication()).positions.some(p=>p.role==='Chair'));assert.ok((await repository.readCouncilLive()).positions.some(p=>p.role==='Chair'&&p.status==='archived'));pass('archive confirmation and retained membership history');
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);assert.equal(overflow,false);assert.deepEqual(errors,[]);assert.ok(!calls.some(c=>c.path==='/api/admin/snapshot'||(c.path.endsWith('/publish')&&c.method!=='GET')));pass('responsive layout; no JS errors or unrelated publication calls');
  await page.screenshot({path:dir+`screenshots/live-editor-${width}.png`,fullPage:true});await context.close();
 }
 writeFileSync(dir+'BROWSER_RESULTS.json',JSON.stringify({scope:'Built React UI, real API and repository with synthetic transactional MySQL fake; no live service or external network',results},null,2)+'\n');console.log(`PASS: ${results.length} desktop/mobile browser acceptance checks.`);
}finally{await browser.close();}
