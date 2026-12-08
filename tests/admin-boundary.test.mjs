import test from 'node:test';
import assert from 'node:assert/strict';
import { Readable } from 'node:stream';
import { createAdminPolicy } from '../server/admin-policy.mjs';
import { authorizeAdmin } from '../server/auth-adapter.mjs';
import { createContentApi } from '../server/content-api.mjs';
import { createMysqlRepository } from '../server/mysql/repository.mjs';
import { fakeMysqlPool, fixture } from './helpers/fake-mysql.mjs';

// Contract tests only: identities and authorize callbacks below are TEST DOUBLES.
// They do not verify real tokens, cookies, logout, expiry, or session revocation.
// No login adapter is implemented or connected by this file.
const origin = 'https://school.example.test';
const now = Date.parse('2030-01-01T00:00:00.000Z');
const identity = { issuer: 'https://identity.example.test', subject: 'synthetic-subject' };
const approval = { id: 'synthetic-admin', ...identity };
const policy = createAdminPolicy([approval]);
const acceptedTestIdentity = async () => policy(identity, now);
const operations = [
  ['GET', '/api/admin/snapshot'], ['PUT', '/api/admin/snapshot'],
  ['POST', '/api/admin/staff'], ['PATCH', '/api/admin/staff/1'],
  ['POST', '/api/admin/staff/1/archive'], ['POST', '/api/admin/staff/1/restore'],
  ['POST', '/api/admin/snapshot/publish'], ['DELETE', '/api/admin/staff/1'],
  ['POST', '/api/admin/documents/1/review-link'],
];
function apiFor(options = {}) {
  return createContentApi({ env: { CONTENT_SOURCE: 'bundled', APP_ORIGIN: origin },
    logger: { error() {} }, ...options });
}
function guardedRepository() {
  let touches = 0;
  return {
    repository: new Proxy({}, { get() { touches++; throw Error('Repository access must be blocked'); } }),
    touches: () => touches,
  };
}
async function call(api, method, path, body, headers = {}) {
  const bytes = body === undefined ? null : Buffer.from(JSON.stringify(body));
  const req = Readable.from(bytes ? [bytes] : []);
  Object.assign(req, { method, url: path, socket: { remoteAddress: 'boundary-test' },
    headers: { origin, ...(bytes ? { 'content-type': 'application/json', 'content-length': String(bytes.length) } : {}), ...headers } });
  const result = {};
  const res = {
    writeHead(status, responseHeaders) { result.status = status; result.headers = responseHeaders; this.headersSent = true; },
    end(value) { result.body = JSON.parse(value); },
  };
  assert.equal(await api(req, res, new URL(path, origin).pathname), true);
  return result;
}

test('unconfigured live adapter rejects every operation despite forged client identity and environment flags', async () => {
  assert.equal(authorizeAdmin, undefined);
  const guard = guardedRepository();
  const api = apiFor({ repository: guard.repository, authorize: authorizeAdmin,
    env: { CONTENT_SOURCE: 'bundled', APP_ORIGIN: origin, AUTH_ENABLED: 'true', ADMIN_ENABLED: 'true' } });
  for (const [method, path] of operations) {
    const result = await call(api, method, path + '?admin=true&subject=synthetic-subject',
      method === 'GET' ? undefined : { actor_id: approval.id, admin: true },
      { 'x-user': approval.id, authorization: 'Bearer synthetic-unverified-token', cookie: 'admin=true; session=forged' });
    assert.equal(result.status, 503);
    assert.equal(result.body.error.code, 'AUTH_NOT_CONFIGURED');
    assert.equal(result.headers['Cache-Control'], 'no-store');
  }
  assert.equal(guard.touches(), 0);
});

test('API rejects a null verifier result before all private reads and writes (test-double rejection only)', async () => {
  const guard = guardedRepository();
  const api = apiFor({ repository: guard.repository, authorize: async () => null });
  for (const [method, path] of operations) {
    const result = await call(api, method, path, method === 'GET' ? undefined : {});
    assert.equal(result.status, 401);
    assert.equal(result.body.error.code, 'UNAUTHENTICATED');
  }
  assert.equal(guard.touches(), 0);
});

test('verifier exceptions fail closed without leaking sensitive details or touching storage', async () => {
  const guard = guardedRepository(), logs = [];
  const api = apiFor({ repository: guard.repository, logger: { error: (...args) => logs.push(args) },
    authorize: async () => { throw new Error('SYNTHETIC_PRIVATE_SESSION_DETAIL'); } });
  for (const [method, path] of operations) {
    const result = await call(api, method, path, method === 'GET' ? undefined : {});
    assert.equal(result.status, 503);
    assert.equal(result.body.error.code, 'CONTENT_UNAVAILABLE');
    assert.ok(!JSON.stringify(result).includes('SYNTHETIC_PRIVATE_SESSION_DETAIL'));
  }
  assert.ok(!JSON.stringify(logs).includes('SYNTHETIC_PRIVATE_SESSION_DETAIL'));
  assert.equal(guard.touches(), 0);
});

test('malformed adapter results cannot grant Admin access', async () => {
  const guard = guardedRepository();
  for (const actor of [
    { id: 123, permissions: [] }, { id: 'x'.repeat(161), permissions: [] },
    { id: 'synthetic-admin' }, { id: 'synthetic-admin', permissions: 'content:read' },
    { id: 'synthetic-admin', permissions: [] },
  ]) {
    const api = apiFor({ repository: guard.repository, authorize: async () => actor });
    const result = await call(api, 'GET', '/api/admin/snapshot');
    assert.equal(result.status, 403);
  }
  assert.equal(guard.touches(), 0);
});

test('test-verified but unapproved identities and domain claims cannot reach private data', async () => {
  const guard = guardedRepository();
  for (const candidate of [
    { ...identity, subject: 'unlisted' },
    { ...identity, issuer: 'https://different.example.test' },
    { issuer: identity.issuer, subject: 'unlisted', email: 'admin@school.example.test', email_verified: true, admin: true },
  ]) {
    const api = apiFor({ repository: guard.repository, authorize: async () => policy(candidate, now) });
    const result = await call(api, 'GET', '/api/admin/snapshot');
    assert.equal(result.status, 401);
  }
  assert.equal(guard.touches(), 0);
});

test('approval expiry, disabling and removal deny the next request even for a previously accepted test identity', async () => {
  let currentTime = now - 1;
  let currentPolicy = createAdminPolicy([{ ...approval, expiresAt: '2030-01-01T00:00:00.000Z' }]);
  let reads = 0;
  const api = apiFor({ authorize: async () => currentPolicy(identity, currentTime),
    repository: { async readDraft() { reads++; return { revision: 1 }; } } });
  assert.equal((await call(api, 'GET', '/api/admin/snapshot')).status, 200);
  currentTime = now;
  assert.equal((await call(api, 'GET', '/api/admin/snapshot')).status, 401);
  currentPolicy = createAdminPolicy([{ ...approval, disabled: true }]);
  assert.equal((await call(api, 'GET', '/api/admin/snapshot')).status, 401);
  currentPolicy = createAdminPolicy([]);
  assert.equal((await call(api, 'GET', '/api/admin/snapshot')).status, 401);
  assert.equal(reads, 1);
});

test('single Admin approval does not bypass approved-origin checks for writes', async () => {
  const guard = guardedRepository();
  const api = apiFor({ repository: guard.repository, authorize: acceptedTestIdentity });
  for (const headers of [
    { origin: undefined }, { origin: 'null' }, { origin: 'https://attacker.example.test' },
    { origin: origin + '/other' }, { 'sec-fetch-site': 'cross-site' },
  ]) {
    const result = await call(api, 'PUT', '/api/admin/snapshot', {}, headers);
    assert.equal(result.status, 403);
    assert.equal(result.body.error.code, 'ORIGIN_FORBIDDEN');
  }
  const unconfigured = apiFor({ env: { CONTENT_SOURCE: 'bundled' }, repository: guard.repository, authorize: acceptedTestIdentity });
  const result = await call(unconfigured, 'PUT', '/api/admin/snapshot', {});
  assert.equal(result.status, 503);
  assert.equal(result.body.error.code, 'ORIGIN_NOT_CONFIGURED');
  assert.equal(guard.touches(), 0);
});

test('one test Admin can add, edit, archive, restore and publish while existing safeguards and attribution remain', async () => {
  const pool = fakeMysqlPool();
  const repository = createMysqlRepository({}, pool);
  let draft = await repository.importSnapshot(fixture(), { actorId: 'fixture-bootstrap' });
  const api = apiFor({ repository, authorize: acceptedTestIdentity });
  const read = await call(api, 'GET', '/api/admin/snapshot');
  assert.equal(read.status, 200);
  const added = await call(api, 'POST', '/api/admin/announcements', {
    expected_revision: draft.revision,
    record: { title: 'Synthetic test announcement', description: 'For isolated API testing only.',
      date: '2030-01-01', category: 'news', link: '', pinned: false },
  });
  assert.equal(added.status, 201);
  draft = added.body.data;
  const staffId = draft.staff[0].id;
  let result = await call(api, 'PATCH', `/api/admin/staff/${staffId}`, {
    expected_revision: draft.revision, record: { name: 'Synthetic updated staff' },
  });
  assert.equal(result.status, 200);
  draft = result.body.data;
  assert.equal(draft.staff[0].name, 'Synthetic updated staff');
  for (const [action, status] of [['archive', 'archived'], ['restore', 'draft']]) {
    result = await call(api, 'POST', `/api/admin/staff/${staffId}/${action}`, { expected_revision: draft.revision });
    assert.equal(result.status, 200);
    draft = result.body.data;
    assert.equal(draft.staff[0].status, status);
  }
  result = await call(api, 'PUT', '/api/admin/snapshot', {
    data: draft, expected_revision: draft.revision, actor_id: 'forged-browser-actor',
  });
  assert.equal(result.status, 400);
  result = await call(api, 'PUT', '/api/admin/snapshot', { data: draft, expected_revision: 0 });
  assert.equal(result.status, 409);
  result = await call(api, 'DELETE', `/api/admin/staff/${staffId}`, { expected_revision: draft.revision });
  assert.equal(result.status, 405); // No new permanent-delete behavior.
  result = await call(api, 'POST', '/api/admin/snapshot/publish', { expected_revision: draft.revision });
  assert.equal(result.status, 409);
  assert.equal(result.body.error.code, 'DOCUMENT_REVIEW_REQUIRED');
  for (const doc of draft.meetings[0].documents) {
    result = await call(api, 'POST', `/api/admin/documents/${doc.id}/review-link`, {
      url: doc.url, expected_revision: draft.revision,
    });
    assert.equal(result.status, 200);
    draft = result.body.data;
  }
  result = await call(api, 'POST', '/api/admin/snapshot/publish', { expected_revision: draft.revision });
  assert.equal(result.status, 200);
  assert.equal(result.body.data.staff[0].status, 'published');
  const audit = pool.inspect().tables.activity_log.slice(1);
  assert.ok(audit.length >= 7);
  assert.ok(audit.every(row => row.actor_id === approval.id));
  result = await call(api, 'POST', '/api/admin/uploads', {});
  assert.equal(result.status, 503);
  assert.equal(result.body.error.code, 'STORAGE_NOT_CONFIGURED');
});
