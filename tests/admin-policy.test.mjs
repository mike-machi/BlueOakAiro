import test from 'node:test';
import assert from 'node:assert/strict';
import { createAdminPolicy, ADMIN_PERMISSIONS } from '../server/admin-policy.mjs';
import { authorizeAdmin } from '../server/auth-adapter.mjs';
import { createContentApi } from '../server/content-api.mjs';

// Synthetic identities only. No provider, credentials, network or real accounts.
const issuer = 'https://identity.example.test';
const identity = { issuer, subject: 'school-subject-001' };
const approval = { id: 'school-admin', ...identity };
const now = Date.parse('2030-01-01T00:00:00.000Z');
const evaluate = (entries = [approval]) => createAdminPolicy(entries);

test('empty approval list denies everyone', () => {
  assert.equal(createAdminPolicy()(identity, now), null);
  assert.equal(createAdminPolicy([])(identity, now), null);
});

test('every explicitly approved identity gets the single Admin permission level', () => {
  assert.deepEqual(evaluate()(identity, now), {
    id: 'school-admin', permissions: ['content:read', 'content:write', 'content:publish'],
  });
  assert.deepEqual(ADMIN_PERMISSIONS, ['content:read', 'content:write', 'content:publish']);
});

test('school and contractor identities use the same explicit approval rules', () => {
  const contractor = { issuer: 'https://contractor-identity.example.test', subject: 'outside-subject-001' };
  const policy = evaluate([approval, { id: 'contractor-admin', ...contractor }]);
  assert.equal(policy(identity, now).id, 'school-admin');
  assert.equal(policy(contractor, now).id, 'contractor-admin');
  assert.deepEqual(policy(identity, now).permissions, policy(contractor, now).permissions);
  assert.equal(policy({ ...contractor, subject: 'outside-subject-002' }, now), null);
});

test('approval configuration cannot select additional or legacy roles', () => {
  for (const role of ['admin', 'reviewer', 'editor', 'publisher', 'owner']) {
    assert.throws(() => evaluate([{ ...approval, role }]), TypeError);
  }
});

test('same issuer, email or domain does not approve an unlisted subject', () => {
  assert.equal(evaluate()({ issuer, subject: 'unlisted', email: 'editor@school.example.test', email_verified: true, domain: 'school.example.test' }, now), null);
});

test('issuer and subject are both required and matched exactly', () => {
  for (const value of [
    { ...identity, issuer: 'https://other.example.test' },
    { ...identity, issuer: issuer + '/' },
    { ...identity, subject: identity.subject.toUpperCase() },
    { ...identity, subject: ' ' + identity.subject },
    { ...identity, issuer: issuer + '\n' },
  ]) assert.equal(evaluate()(value, now), null);
});

test('caller-supplied roles, permissions and actor IDs cannot control authorization', () => {
  const claims = { role: 'owner', permissions: ['system:all'], id: 'forged-admin', admin: true };
  const policy = evaluate();
  assert.deepEqual(policy({ ...identity, ...claims }, now), {
    id: 'school-admin', permissions: ['content:read', 'content:write', 'content:publish'],
  });
  assert.equal(policy({ ...identity, subject: 'unlisted', ...claims }, now), null);
});

test('disabled approval denies access', () => {
  assert.equal(evaluate([{ ...approval, disabled: true }])(identity, now), null);
});

test('contractor access expires exactly at the configured instant on each evaluation', () => {
  const expiresAt = '2030-01-01T00:00:00.000Z';
  const policy = evaluate([{ ...approval, expiresAt }]);
  assert.ok(policy(identity, now - 1));
  assert.equal(policy(identity, now), null);
  assert.equal(policy(identity, now + 1), null);
});

test('no expiration is permitted only when absent or explicitly null', () => {
  assert.ok(evaluate()(identity, now));
  assert.ok(evaluate([{ ...approval, expiresAt: null }])(identity, now));
});

test('malformed identities fail closed', () => {
  for (const value of [undefined, null, true, 'identity', [], {}, { issuer }, { subject: identity.subject },
    { ...identity, issuer: '' }, { ...identity, subject: 1 }, { ...identity, subject: 'x'.repeat(1025) }]) {
    assert.equal(evaluate()(value, now), null);
  }
});

test('invalid evaluation times fail closed', () => {
  for (const time of [NaN, Infinity, -1, null, '2030-01-01', 1.5]) assert.equal(evaluate()(identity, time), null);
});

test('default clock is checked on every evaluation', t => {
  t.mock.method(Date, 'now', () => now - 1);
  const policy = evaluate([{ ...approval, expiresAt: '2030-01-01T00:00:00.000Z' }]);
  assert.ok(policy(identity));
  Date.now.mock.mockImplementation(() => now);
  assert.equal(policy(identity), null);
});

test('invalid or ambiguous approval lists throw rather than partially grant access', () => {
  for (const entries of [null, {}, 'all', [null], [[]],
    [{ ...approval, id: '' }], [{ ...approval, id: 'x'.repeat(161) }],
    [{ ...approval, issuer: '' }], [{ ...approval, subject: null }],
    [{ ...approval, role: 'owner' }], [{ ...approval, role: '__proto__' }],
    [{ ...approval, role: 'constructor' }], [{ ...approval, disabled: 'false' }],
    [{ ...approval, email: 'editor@school.example.test' }],
    [{ ...approval, domain: 'school.example.test' }],
    [{ ...approval, permissions: ['content:publish'] }],
  ]) assert.throws(() => evaluate(entries), TypeError);
});

test('invalid, ambiguous, normalized or non-UTC expiry values are rejected', () => {
  for (const expiresAt of ['', undefined, 0, new Date(now), 'bad-date', '2030-02-30T00:00:00.000Z',
    '2030-01-01', '2030-01-01T00:00:00+00:00', '2030-01-01T00:00:00Z']) {
    // Undefined is equivalent to an omitted optional property, so test it separately below.
    if (expiresAt !== undefined) assert.throws(() => evaluate([{ ...approval, expiresAt }]), TypeError);
  }
  assert.ok(evaluate([{ ...approval, expiresAt: undefined }])(identity, now));
});

test('duplicate identities or stable app IDs are rejected without merging privileges', () => {
  assert.throws(() => evaluate([approval, { ...approval, id: 'different-id' }]), TypeError);
  assert.throws(() => evaluate([approval, { ...approval, subject: 'another-subject' }]), TypeError);
});

test('identity keys cannot collide through delimiter characters', () => {
  const policy = evaluate([{ ...approval, issuer: 'a:b', subject: 'c' }]);
  assert.ok(policy({ issuer: 'a:b', subject: 'c' }, now));
  assert.equal(policy({ issuer: 'a', subject: 'b:c' }, now), null);
});

test('approval and permission mutation cannot alter an already compiled policy', () => {
  const input = [{ ...approval, disabled: true }];
  const policy = evaluate(input);
  input[0].disabled = false;
  input[0].subject = 'extra';
  input.push({ ...approval, id: 'extra', subject: 'extra' });
  assert.equal(policy(identity, now), null);
  assert.equal(policy({ issuer, subject: 'extra' }, now), null);
  const actor = evaluate()(identity, now);
  assert.throws(() => actor.permissions.push('system:all'), TypeError);
  assert.throws(() => { actor.id = 'forged'; }, TypeError);
  assert.throws(() => { ADMIN_PERMISSIONS[0] = 'system:all'; }, TypeError);
});

test('rebuilt approval policy reflects account removal or disabling', () => {
  assert.ok(evaluate()(identity, now));
  assert.equal(evaluate([])(identity, now), null);
  assert.equal(evaluate([{ ...approval, disabled: true }])(identity, now), null);
});

test('loading and evaluating the policy does not configure live authentication or touch the repository', async () => {
  assert.equal(authorizeAdmin, undefined);
  assert.ok(evaluate()(identity, now));
  let touches = 0;
  const repository = new Proxy({}, { get() { touches++; throw Error('Repository must stay disconnected'); } });
  const api = createContentApi({ env: { CONTENT_SOURCE: 'bundled', AUTH_ENABLED: 'true', ADMIN_ENABLED: 'true' }, repository, authorize: authorizeAdmin });
  async function call(method, path) {
    let status, body;
    const handled = await api({ method, url: path + '?subject=' + identity.subject,
      headers: { 'x-user': 'school-admin', authorization: 'Bearer synthetic-not-a-token' },
      socket: { remoteAddress: 'policy-lockout-test' },
    }, { writeHead(code) { status = code; }, end(value) { body = JSON.parse(value); } }, path);
    assert.equal(handled, true);
    return { status, body };
  }
  for (const [method, path] of [
    ['GET', '/api/admin/snapshot'], ['PUT', '/api/admin/snapshot'],
    ['POST', '/api/admin/snapshot/publish'], ['GET', '/api/admin/staff'],
    ['GET', '/api/admin/announcements'], ['GET', '/api/admin/meetings'],
  ]) {
    const result = await call(method, path);
    assert.equal(result.status, 503);
    assert.equal(result.body.error.code, 'AUTH_NOT_CONFIGURED');
  }
  const status = await call('GET', '/api/content-status');
  assert.equal(status.body.authentication_configured, false);
  assert.equal(status.body.uploads_enabled, false);
  assert.equal(touches, 0);
});
