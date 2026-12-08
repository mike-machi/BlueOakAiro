import test from 'node:test';
import assert from 'node:assert/strict';
import { fakeMysqlPool, fixture } from './helpers/fake-mysql.mjs';
import { createMysqlRepository } from '../server/mysql/repository.mjs';
import { mysqlOptions } from '../server/mysql/connection.mjs';
import { validateSnapshot, publicSnapshot, markPublished, dateOnly, contentUrl, assertPublishable } from '../server/content-model.mjs';
import { reconcileMeetings } from '../server/reconcile-import.mjs';
const actorId='test-school-admin';
async function setup(){const pool=fakeMysqlPool(),repo=createMysqlRepository({},pool);const data=await repo.importSnapshot(fixture(),{actorId});return {pool,repo,data};}
async function reviewAll(repo,data){for(const d of data.meetings.flatMap(m=>m.documents))data=await repo.reviewLink(d.id,d.url,{expectedRevision:data.revision,actorId});return data;}

test('connection configuration validates without opening a connection',()=>{
  assert.throws(()=>mysqlOptions({}),/DB_/);
  const env={DB_HOST:'test.invalid',DB_PORT:'3306',DB_NAME:'test',DB_USER:'test',DB_PASSWORD:'not-a-live-credential',MYSQL_TLS:'required'};
  const opts=mysqlOptions(env);assert.equal(opts.multipleStatements,false);assert.equal(opts.dateStrings,true);assert.equal(opts.timezone,'Z');assert.equal(opts.ssl.rejectUnauthorized,true);
  for(const port of ['0','65536','3306.5','3306x'])assert.throws(()=>mysqlOptions({...env,DB_PORT:port}));
  assert.throws(()=>mysqlOptions({...env,MYSQL_POOL_LIMIT:'100'}));
});
test('strict metadata validation rejects unknown fields, invalid relationships and dates',()=>{
  assert.equal(dateOnly('2028-02-29'),'2028-02-29');
  for(const d of ['2026-02-29','2026-09-31','09/01/2026'])assert.throws(()=>dateOnly(d));
  const unknown=fixture();unknown.staff[0].actor_id='client-claimed';assert.throws(()=>validateSnapshot(unknown),/Unknown field/);
  const rel=fixture();rel.staff[0].category_id='missing';assert.throws(()=>validateSnapshot(rel),/Unknown staff category/);
  const rel2=fixture();rel2.meetings[0].committee_id='missing';assert.throws(()=>validateSnapshot(rel2),/Unknown committee/);
  const dup=fixture();dup.meetings.push({...structuredClone(dup.meetings[0]),id:'other'});assert.throws(()=>validateSnapshot(dup),/Duplicate active/);
});
test('URLs reject executable, credential, HTTP and protocol-relative values',()=>{
  for(const url of ['javascript:alert(1)','data:application/pdf;base64,abc','http://example.org/a.pdf','//example.org/a','/\\example.org/a','https://user:pass@example.org/a'])assert.throws(()=>contentUrl(url));
  assert.equal(contentUrl('/docs/a.pdf'),'/docs/a.pdf');assert.equal(contentUrl('https://example.org/a.pdf'),'https://example.org/a.pdf');
});
test('initial import maps numeric IDs and relations, stays draft-only, and is idempotent',async()=>{
  const {pool,repo,data}=await setup();assert.equal(data.revision,1);assert.match(data.staff[0].id,/^\d+$/);assert.equal(data.staff[0].category_id,data.categories[0].id);assert.equal(data.meetings[0].committee_id,data.committees[0].id);
  assert.equal(data.staff[0].status,'draft');assert.ok(data.meetings[0].documents.every(d=>d.verification_state==='unverified'));
  assert.equal(pool.inspect().state.published_revision_id,null);await assert.rejects(()=>repo.readPublic(),e=>e.code==='CONTENT_NOT_PUBLISHED');
  const again=await repo.importSnapshot(fixture(),{actorId});assert.equal(again.import_unchanged,true);assert.equal(again.revision,1);
  const different=fixture();different.staff[0].name='Changed';await assert.rejects(()=>repo.importSnapshot(different,{actorId}),e=>e.code==='IMPORT_NOT_EMPTY');
  assert.equal(pool.inspect().tables.activity_log.length,1);
});
test('no actor, missing revisions and stale revisions fail without changing content',async()=>{
  const {pool,repo,data}=await setup();const before=pool.inspect();
  await assert.rejects(()=>repo.saveDraft(data,{expectedRevision:1,actorId:''}),e=>e.code==='ACTOR_REQUIRED');
  await assert.rejects(()=>repo.saveDraft(data,{expectedRevision:0,actorId}),e=>e.code==='REVISION_CONFLICT');
  assert.deepEqual(pool.inspect(),before);
});
test('publication requires per-document review and exact URL acknowledgement',async()=>{
  const {pool,repo,data}=await setup();
  await assert.rejects(()=>repo.publish({expectedRevision:1,actorId}),e=>e.code==='DOCUMENT_REVIEW_REQUIRED');
  await assert.rejects(()=>repo.reviewLink(data.meetings[0].documents[0].id,'/docs/wrong.pdf',{expectedRevision:1,actorId}),e=>e.code==='LINK_CHANGED');
  assert.equal(pool.inspect().state.revision,1);
  const reviewed=await reviewAll(repo,data),published=await repo.publish({expectedRevision:reviewed.revision,actorId});
  const result=publicSnapshot(await repo.readPublic());assert.equal(result.meetings[0].documents.length,2);assert.deepEqual(result.meetings[0].documents.map(d=>d.part),[1,2]);assert.equal(published.staff[0].status,'published');
});
test('draft editing leaves published snapshot immutable until explicit publication',async()=>{
  const {pool,repo,data}=await setup();const reviewed=await reviewAll(repo,data),published=await repo.publish({expectedRevision:reviewed.revision,actorId});
  const oldPointer=pool.inspect().state.published_revision_id;const oldJson=pool.inspect().tables.content_revisions.find(r=>r.id===oldPointer).snapshot_json;
  const next=structuredClone(published);next.staff[0].name='New draft name';next.staff[0].status='published';const saved=await repo.saveDraft(next,{expectedRevision:published.revision,actorId});
  assert.equal(saved.staff[0].status,'draft');assert.equal((await repo.readPublic()).staff[0].name,'Jane Example');assert.equal(pool.inspect().state.published_revision_id,oldPointer);assert.equal(pool.inspect().tables.content_revisions.find(r=>r.id===oldPointer).snapshot_json,oldJson);
});
test('audit failure rolls back relational rows, versions and both pointers',async()=>{
  const {pool,repo,data}=await setup();const before=pool.inspect();pool.failAudit=true;const next=structuredClone(data);next.staff[0].name='Must roll back';next.meetings[0].documents[0].url='/docs/replacement.pdf';
  await assert.rejects(()=>repo.saveDraft(next,{expectedRevision:1,actorId}),/forced audit/);assert.deepEqual(pool.inspect(),before);assert.ok(pool.rollbacks>0);
});
test('concurrent saves of the same revision cannot silently overwrite each other',async()=>{
  const {repo,data}=await setup();const a=structuredClone(data),b=structuredClone(data);a.staff[0].name='First editor';b.staff[0].name='Second editor';
  const outcomes=await Promise.allSettled([repo.saveDraft(a,{expectedRevision:1,actorId}),repo.saveDraft(b,{expectedRevision:1,actorId})]);
  assert.equal(outcomes.filter(o=>o.status==='fulfilled').length,1);assert.equal(outcomes.find(o=>o.status==='rejected').reason.code,'REVISION_CONFLICT');assert.equal((await repo.readDraft()).revision,2);
});
test('replacements create a new immutable version and reset link approval',async()=>{
  const {pool,repo,data}=await setup();const reviewed=await reviewAll(repo,data),published=await repo.publish({expectedRevision:reviewed.revision,actorId});
  const next=structuredClone(published);next.meetings[0].documents[0].url='/docs/new-packet.pdf';next.meetings[0].documents[0].version=999;next.meetings[0].documents[0].verification_state='reviewed_existing_link';
  const saved=await repo.saveDraft(next,{expectedRevision:published.revision,actorId}),d=saved.meetings[0].documents[0];assert.equal(d.version,2);assert.equal(d.verification_state,'unverified');assert.equal(pool.inspect().tables.document_versions.length,3);
  assert.equal((await repo.readPublic()).meetings[0].documents[0].url,'/docs/packet-1.pdf');await assert.rejects(()=>repo.publish({expectedRevision:saved.revision,actorId}),e=>e.code==='DOCUMENT_REVIEW_REQUIRED');
});
test('permanent deletion and attachment moves are rejected',async()=>{
  const {repo,data}=await setup();
  for(const key of ['staff','categories','announcements','meetings']){const next=structuredClone(data);next[key]=[];await assert.rejects(()=>repo.saveDraft(next,{expectedRevision:1,actorId}));}
  const next=structuredClone(data);next.meetings[0].documents.pop();await assert.rejects(()=>repo.saveDraft(next,{expectedRevision:1,actorId}),/Archive attachments/);
});
test('a legacy ID alias cannot resolve two input rows to one database row',async()=>{
  const {pool,repo,data}=await setup();const before=pool.inspect(),next=structuredClone(data);next.staff.push({...next.staff[0],id:'staff-jane',name:'Alias collision'});
  await assert.rejects(()=>repo.saveDraft(next,{expectedRevision:1,actorId}),e=>e.code==='ID_ALIAS_CONFLICT');assert.deepEqual(pool.inspect(),before);
});
test('content values remain query parameters rather than SQL text',async()=>{
  const {pool,repo,data}=await setup();const next=structuredClone(data),payload="Robert'); DROP TABLE staff_members; --";next.staff[0].name=payload;await repo.saveDraft(next,{expectedRevision:1,actorId});
  assert.ok(pool.queries.some(q=>q.params.includes(payload)));assert.ok(pool.queries.every(q=>!q.sql.includes(payload)));assert.equal((await repo.readDraft()).staff[0].name,payload);
});
test('public projection omits drafts, archived rows and all internal document metadata',()=>{
  const data=markPublished(validateSnapshot(fixture()));data.staff.push({...data.staff[0],id:'private',name:'PRIVATE_DRAFT',status:'draft'});data.announcements[0].status='archived';data.meetings[0].documents[1].status='archived';
  const result=publicSnapshot(data),text=JSON.stringify(result);assert.equal(result.staff.length,1);assert.equal(result.announcements.length,0);assert.equal(result.meetings[0].documents.length,1);
  for(const internal of ['PRIVATE_DRAFT','verification_state','upload_state','original_filename','updated_at','revision','uploaded_by'])assert.ok(!text.includes(internal));
});
test('publication rejects unsafe local paths, unapproved remote hosts and unuploaded metadata',()=>{
  const data=validateSnapshot(fixture());data.meetings[0].documents.forEach(d=>{d.verification_state='reviewed_existing_link';});assert.doesNotThrow(()=>assertPublishable(data));
  for(const url of ['/admin/private.pdf','/docs/../private.pdf','/docs/%2e%2e/private.pdf','https://other.example/a.pdf']){const next=structuredClone(data);next.meetings[0].documents[0].url=url;assert.throws(()=>assertPublishable(next));}
  const next=structuredClone(data);next.meetings[0].documents[0].url='https://files.example.org/a.pdf';assert.doesNotThrow(()=>assertPublishable(next,{DOCUMENT_ALLOWED_HOSTS:'files.example.org'}));
});
test('import reconciliation preserves all attachments and requires acknowledgement in the report',()=>{
  const raw=fixture(),second=structuredClone(raw.meetings[0]);second.id='duplicate-meeting';second.documents.forEach(d=>{d.id+='-duplicate';});raw.meetings.push(second);const before=JSON.stringify(raw),proposed=reconcileMeetings(raw);
  assert.equal(proposed.data.meetings.length,1);assert.equal(proposed.data.meetings[0].documents.length,4);assert.equal(proposed.review.requires_acknowledgement,true);assert.equal(proposed.review.merged_meetings.length,1);assert.equal(JSON.stringify(raw),before);assert.doesNotThrow(()=>validateSnapshot(proposed.data));
});
