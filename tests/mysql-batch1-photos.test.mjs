import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import sharp from 'sharp';
import { createContentApi } from '../server/content-api.mjs';
import { createMysqlRepository } from '../server/mysql/repository.mjs';
import { normalizePhoto, managedPhotoId, PHOTO_INPUT_BYTES, PHOTO_OUTPUT_BYTES } from '../server/photos.mjs';
import { fakeMysqlPool, fixture } from './helpers/fake-mysql-batch1.mjs';
import { validateRecord, publicSnapshot } from '../server/content-model.mjs';
const origin = 'https://school.example.org';
const actor = { id: 'verified-photo-test', permissions: ['content:read', 'content:write', 'content:publish'] };
const authorize = async () => actor;
const jpeg = async () => 'data:image/jpeg;base64,' + (await sharp({create:{width:180,height:120,channels:3,background:'#2b5361'}}).jpeg().toBuffer()).toString('base64');
async function server(t, options = {}) {
  const api = createContentApi({env:{CONTENT_SOURCE:'mysql',APP_ORIGIN:origin,PHOTO_UPLOADS_ENABLED:'true'},authorize,logger:{error(){}},...options});
  const s = createServer((req,res) => { void api(req,res,new URL(req.url,'http://local').pathname); });
  await new Promise(resolve => s.listen(0,'127.0.0.1',resolve));
  t.after(async () => {s.closeAllConnections();await new Promise(resolve => s.close(resolve));});
  return async (path, method='GET', body, headers={}) => {
    const r = await fetch(`http://127.0.0.1:${s.address().port}`+path,{method,headers:{Origin:origin,...(body===undefined?{}:{'Content-Type':'application/json'}),...headers},...(body===undefined?{}:{body:JSON.stringify(body)})});
    const bytes = Buffer.from(await r.arrayBuffer());
    return {status:r.status,headers:r.headers,bytes,json:bytes.length && r.headers.get('content-type')?.includes('application/json') ? JSON.parse(bytes.toString()) : null};
  };
}
async function initialized() {
  const pool = fakeMysqlPool(), repository = createMysqlRepository({PHOTO_UPLOADS_ENABLED:'true'},pool);
  const source = fixture();source.meetings=[];
  let data = await repository.importSnapshot(source,{actorId:actor.id});
  data = await repository.publish({expectedRevision:data.revision,actorId:actor.id});
  return {pool,repository,data};
}
test('normalization strips metadata, orients, limits dimensions, re-encodes and hashes real pixels',async () => {
  const raw = await sharp({create:{width:2000,height:1000,channels:3,background:'#355764'}}).withMetadata({orientation:6}).jpeg().toBuffer();
  const p = await normalizePhoto('data:image/jpeg;base64,'+raw.toString('base64'));
  assert.equal(p.content_type,'image/webp');assert.ok(p.size_bytes <= PHOTO_OUTPUT_BYTES);assert.equal(p.sha256.length,64);
  const metadata = await sharp(Buffer.from(p.data_url.split(',')[1],'base64')).metadata();
  assert.equal(metadata.format,'webp');assert.equal(metadata.width,600);assert.equal(metadata.height,1200);assert.equal(metadata.exif,undefined);assert.equal(metadata.orientation,undefined);
});
test('unsupported, forged, malformed, empty, oversized and excessive-pixel images are rejected',async () => {
  for (const input of ['', 'data:image/svg+xml;base64,PHN2Zy8+', 'data:image/jpeg;base64,SGVsbG8=', 'data:image/jpeg;base64,%%%%', 'https://example.org/photo.jpg']) await assert.rejects(()=>normalizePhoto(input),e=>[400,413].includes(e.status));
  const png = await sharp({create:{width:1,height:1,channels:3,background:'#fff'}}).png().toBuffer();
  await assert.rejects(()=>normalizePhoto('data:image/jpeg;base64,'+png.toString('base64')),e=>e.code==='INVALID_PHOTO');
  await assert.rejects(()=>normalizePhoto('x'.repeat(PHOTO_INPUT_BYTES*2)),e=>e.status===413);
  const huge = await sharp({create:{width:4100,height:4100,channels:3,background:'#fff'}}).png().toBuffer();
  await assert.rejects(()=>normalizePhoto('data:image/png;base64,'+huge.toString('base64')),e=>e.code==='INVALID_PHOTO');
});
test('photo endpoints keep existing authentication, read/write scopes, origin and explicit enablement gates',async t => {
  let touched=0;const repository=new Proxy({},{get(){touched++;throw Error('Must not touch database');}});
  let call=await server(t,{authorize:undefined,repository});assert.equal((await call('/api/admin/photos','POST',{})).json.error.code,'AUTH_NOT_CONFIGURED');
  assert.equal((await call('/api/content-status')).json.photo_uploads_enabled,false);
  call=await server(t,{authorize:async()=>null,repository});assert.equal((await call('/api/admin/photos','POST',{})).status,401);
  call=await server(t,{authorize:async()=>({id:'reader',permissions:['content:read']}),repository});assert.equal((await call('/api/admin/photos','POST',{})).status,403);
  call=await server(t,{repository});assert.equal((await call('/api/admin/photos','POST',{}, {Origin:'https://other.example'})).status,403);
  call=await server(t,{env:{APP_ORIGIN:origin},repository});assert.equal((await call('/api/admin/photos','POST',{})).json.error.code,'PHOTO_UPLOADS_DISABLED');
  call=await server(t,{env:{PHOTO_UPLOADS_ENABLED:'true'},repository});assert.equal((await call('/api/admin/photos','POST',{})).json.error.code,'ORIGIN_NOT_CONFIGURED');
  assert.equal(touched,0);
});
test('upload rejects unknown fields, oversized JSON and compressed bodies without repository writes',async t => {
  let touched=0;const repository=new Proxy({},{get(){touched++;throw Error('Must not touch database');}}),call=await server(t,{repository});
  assert.equal((await call('/api/admin/photos','POST',{data_url:await jpeg(),actor_id:'forged'})).status,400);
  assert.equal((await call('/api/admin/photos','POST',{data_url:'x'.repeat(3*1024*1024)})).status,413);
  assert.equal((await call('/api/admin/photos','POST',{}, {'Content-Encoding':'gzip'})).status,415);
  assert.equal(touched,0);
});
test('upload is immutable, audited, outside snapshots, private before publication, and does not advance workspace',async t => {
  const {pool,repository,data}=await initialized(),call=await server(t,{repository});
  const uploaded=await call('/api/admin/photos','POST',{data_url:await jpeg()});assert.equal(uploaded.status,201);
  const photo=uploaded.json.data;assert.equal(managedPhotoId(photo.url),photo.id);assert.ok(!('data_url' in photo));
  const second=await call('/api/admin/photos','POST',{data_url:await jpeg()});assert.notEqual(second.json.data.id,photo.id);
  assert.equal((await repository.readDraft()).revision,data.revision);assert.equal((await repository.readPublic()).staff[0].image,'/images/jane.jpg');
  assert.equal((await call(photo.url)).status,404);
  let p=await call('/api/admin/photos/'+photo.id);assert.equal(p.status,200);assert.equal(p.headers.get('cache-control'),'no-store');assert.equal(p.headers.get('content-type'),'image/webp');
  p=await call('/api/admin/photos/'+photo.id,'HEAD');assert.equal(p.status,200);assert.equal(p.bytes.length,0);
  assert.equal((await call('/api/admin/photos/'+photo.id,'DELETE',{})).status,405);
  assert.equal(pool.inspect().tables.photo_assets.length,2);
  assert.equal(pool.inspect().tables.activity_log.filter(r=>r.action==='photo_upload').length,2);
  assert.ok(pool.inspect().tables.content_revisions.every(r=>!r.snapshot_json.includes('base64,')));
});
test('draft replacement/removal never changes published image; historical assets can be restored without uploading',async t => {
  const {pool,repository}=await initialized(),call=await server(t,{repository});
  const upload=async()=> (await call('/api/admin/photos','POST',{data_url:await jpeg()})).json.data;
  const first=await upload();let draft=await repository.readDraft();draft.staff[0].image=first.url;draft.staff[0].imageAlt='Jane in the school garden';
  draft=await repository.saveDraft(draft,{expectedRevision:draft.revision,actorId:actor.id});
  assert.equal((await call(first.url)).status,404);
  draft=await repository.publish({expectedRevision:draft.revision,actorId:actor.id});assert.equal((await call(first.url)).status,200);
  assert.equal(publicSnapshot(await repository.readPublic()).staff[0].imageAlt,'Jane in the school garden');
  const second=await upload();draft.staff[0].image=second.url;
  draft=await repository.saveDraft(draft,{expectedRevision:draft.revision,actorId:actor.id});
  assert.equal((await call(first.url)).status,200);assert.equal((await call(second.url)).status,404);
  draft=await repository.publish({expectedRevision:draft.revision,actorId:actor.id});
  assert.equal((await call(first.url)).status,404);assert.equal((await call(second.url)).status,200);
  assert.equal((await call('/api/admin/photos/'+first.id)).status,200);
  draft.staff[0].image='';draft=await repository.saveDraft(draft,{expectedRevision:draft.revision,actorId:actor.id});
  assert.equal((await call(second.url)).status,200);
  draft=await repository.publish({expectedRevision:draft.revision,actorId:actor.id});assert.equal((await call(second.url)).status,404);
  draft.staff[0].image=first.url;draft=await repository.saveDraft(draft,{expectedRevision:draft.revision,actorId:actor.id});
  await repository.publish({expectedRevision:draft.revision,actorId:actor.id});assert.equal((await call(first.url)).status,200);
  assert.equal(pool.inspect().tables.photo_assets.length,2);assert.ok(pool.inspect().tables.content_revisions.every(r=>!r.snapshot_json.includes('base64,')));
});
test('archived records do not expose photos and bundled mode does not expose database photos',async t => {
  const {repository}=await initialized(),call=await server(t,{repository});
  const photo=(await call('/api/admin/photos','POST',{data_url:await jpeg()})).json.data;
  let data=await repository.readDraft();data.staff[0].image=photo.url;data.staff[0].status='archived';
  data=await repository.saveDraft(data,{expectedRevision:data.revision,actorId:actor.id});await repository.publish({expectedRevision:data.revision,actorId:actor.id});
  assert.equal((await call(photo.url)).status,404);
  const bundled=await server(t,{env:{CONTENT_SOURCE:'bundled'},repository});assert.equal((await bundled(photo.url)).status,404);
});
test('new repository and API instances load an existing published photo without an in-memory image cache',async t => {
  const {pool,repository}=await initialized();
  const photo=await repository.savePhoto(await normalizePhoto(await jpeg()),{actorId:actor.id});
  let data=await repository.readDraft();data.staff[0].image=photo.url;data.staff[0].imageAlt='Jane at school';
  data=await repository.saveDraft(data,{expectedRevision:data.revision,actorId:actor.id});
  await repository.publish({expectedRevision:data.revision,actorId:actor.id});
  const fresh=createMysqlRepository({PHOTO_UPLOADS_ENABLED:'true'},pool),call=await server(t,{repository:fresh});
  assert.equal((await fresh.readPublic()).staff[0].imageAlt,'Jane at school');
  const r=await call(photo.url);assert.equal(r.status,200);assert.ok(r.bytes.length>0);
  assert.equal((await sharp(r.bytes).metadata()).format,'webp');
});
test('missing photo references are rejected before any revision is committed',async () => {
  const {repository,data}=await initialized();data.staff[0].image='/api/public/photos/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
  await assert.rejects(()=>repository.saveDraft(data,{expectedRevision:data.revision,actorId:actor.id}),e=>e.code==='PHOTO_NOT_FOUND');
  assert.equal((await repository.readDraft()).revision,data.revision);
  assert.throws(()=>managedPhotoId('/api/public/photos/../../secret'),e=>e.code==='INVALID_PHOTO_REFERENCE');
});
test('database packet limit and audit failure leave no partial photo or revision writes',async () => {
  const {pool,repository,data}=await initialized(),normalized=await normalizePhoto(await jpeg());
  pool.maxPacket=1024;await assert.rejects(()=>repository.savePhoto(normalized,{actorId:actor.id}),e=>e.code==='PHOTO_DATABASE_LIMIT');
  assert.equal(pool.inspect().tables.photo_assets.length,0);
  pool.maxPacket=4194304;pool.failAudit=true;await assert.rejects(()=>repository.savePhoto(normalized,{actorId:actor.id}),/forced audit failure/);
  assert.equal(pool.inspect().tables.photo_assets.length,0);assert.equal((await repository.readDraft()).revision,data.revision);
});
test('database failures are redacted and photo descriptions are validated without breaking legacy staff',async t => {
  const call=await server(t,{repository:{savePhoto:async()=>{throw new Error('SECRET_SQL_PASSWORD');}}});
  const r=await call('/api/admin/photos','POST',{data_url:await jpeg()});assert.equal(r.status,503);assert.ok(!JSON.stringify(r.json).includes('SECRET'));
  const legacy=fixture().staff[0];assert.ok(!('imageAlt' in validateRecord('staff',legacy)));
  assert.equal(validateRecord('staff',{...legacy,imageAlt:'  Jane outdoors  '}).imageAlt,'Jane outdoors');
  assert.throws(()=>validateRecord('staff',{...legacy,imageAlt:'x'.repeat(301)}));
  assert.throws(()=>validateRecord('staff',{...legacy,image:'data:image/webp;base64,AA=='}));
});
