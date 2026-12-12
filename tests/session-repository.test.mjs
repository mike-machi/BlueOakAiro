/**
 * Isolated tests for server/mysql/session-repository.mjs.
 *
 * Uses fakeSessionPool — no real database. These tests verify application-level
 * behavior only; they do not establish MySQL compatibility.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import {
  createSession,
  lookupSession,
  invalidateSession,
  deleteExpiredSessions,
  recordFailedAttempt,
  checkAccountCooldown,
  clearFailedAttempts,
} from '../server/mysql/session-repository.mjs';
import { fakeSessionPool } from './helpers/fake-session-db.mjs';

const ACCOUNT_ID = 1;
const IDLE_MS = 30 * 60 * 1000;

function sha256(buf) {
  return createHash('sha256').update(buf).digest();
}

function future(ms = 8 * 60 * 60 * 1000) {
  return new Date(Date.now() + ms);
}

// ---------------------------------------------------------------------------
// createSession
// ---------------------------------------------------------------------------

test('createSession returns a 32-byte Buffer token', async () => {
  const pool = fakeSessionPool();
  const token = await createSession({ pool, accountId: ACCOUNT_ID, expiresAt: future() });
  assert.ok(Buffer.isBuffer(token));
  assert.equal(token.length, 32);
});

test('createSession stores SHA-256 of token, not the token itself', async () => {
  const pool = fakeSessionPool();
  const token = await createSession({ pool, accountId: ACCOUNT_ID, expiresAt: future() });
  const stored = pool._sessions[0].token_hash;
  assert.ok(Buffer.isBuffer(stored));
  assert.deepEqual(stored, sha256(token));
  assert.notDeepEqual(stored, token);
});

test('createSession invalidates any existing active session for the account', async () => {
  const pool = fakeSessionPool();
  await createSession({ pool, accountId: ACCOUNT_ID, expiresAt: future() });
  assert.equal(pool._sessions.length, 1);
  assert.equal(pool._sessions[0].invalidated, false);

  await createSession({ pool, accountId: ACCOUNT_ID, expiresAt: future() });
  assert.equal(pool._sessions.length, 2);
  assert.equal(pool._sessions[0].invalidated, true);
  assert.equal(pool._sessions[1].invalidated, false);
});

// ---------------------------------------------------------------------------
// lookupSession
// ---------------------------------------------------------------------------

test('lookupSession returns accountId and sessionId for a valid session', async () => {
  const pool = fakeSessionPool();
  const token = await createSession({ pool, accountId: ACCOUNT_ID, expiresAt: future() });
  const result = await lookupSession({ pool, tokenBuffer: token, idleTimeoutMs: IDLE_MS });
  assert.ok(result);
  assert.equal(result.accountId, ACCOUNT_ID);
  assert.ok(result.sessionId);
});

test('lookupSession returns null for unknown token', async () => {
  const pool = fakeSessionPool();
  const result = await lookupSession({ pool, tokenBuffer: Buffer.alloc(32), idleTimeoutMs: IDLE_MS });
  assert.equal(result, null);
});

test('lookupSession returns null for invalidated session', async () => {
  const pool = fakeSessionPool();
  const token = await createSession({ pool, accountId: ACCOUNT_ID, expiresAt: future() });
  await invalidateSession({ pool, tokenBuffer: token });
  const result = await lookupSession({ pool, tokenBuffer: token, idleTimeoutMs: IDLE_MS });
  assert.equal(result, null);
});

test('lookupSession returns null for expired session', async () => {
  const pool = fakeSessionPool();
  const past = new Date(Date.now() - 1000);
  const token = await createSession({ pool, accountId: ACCOUNT_ID, expiresAt: past });
  const result = await lookupSession({ pool, tokenBuffer: token, idleTimeoutMs: IDLE_MS });
  assert.equal(result, null);
});

test('lookupSession returns null when idle timeout exceeded', async () => {
  const pool = fakeSessionPool();
  const longAgo = new Date(Date.now() - 31 * 60 * 1000).toISOString().replace('T', ' ').replace('Z', '');
  const token = await createSession({ pool, accountId: ACCOUNT_ID, expiresAt: future() });
  // Manually set last_seen_at to 31 minutes ago.
  pool._sessions[pool._sessions.length - 1].last_seen_at = longAgo;
  const result = await lookupSession({ pool, tokenBuffer: token, idleTimeoutMs: IDLE_MS });
  assert.equal(result, null);
});

test('lookupSession with updateLastSeen=false does not update last_seen_at', async () => {
  const pool = fakeSessionPool();
  const token = await createSession({ pool, accountId: ACCOUNT_ID, expiresAt: future() });
  const before = pool._sessions[pool._sessions.length - 1].last_seen_at;
  await new Promise(r => setTimeout(r, 5));
  await lookupSession({ pool, tokenBuffer: token, idleTimeoutMs: IDLE_MS, updateLastSeen: false });
  const after = pool._sessions[pool._sessions.length - 1].last_seen_at;
  assert.equal(before, after);
});

test('lookupSession with updateLastSeen=true updates last_seen_at', async () => {
  const pool = fakeSessionPool();
  const token = await createSession({ pool, accountId: ACCOUNT_ID, expiresAt: future() });
  const before = pool._sessions[pool._sessions.length - 1].last_seen_at;
  // Advance time by injecting a later 'now'.
  const later = new Date(Date.now() + 5000);
  await lookupSession({ pool, tokenBuffer: token, idleTimeoutMs: IDLE_MS, updateLastSeen: true, now: later });
  const after = pool._sessions[pool._sessions.length - 1].last_seen_at;
  assert.notEqual(before, after);
});

// ---------------------------------------------------------------------------
// invalidateSession
// ---------------------------------------------------------------------------

test('invalidateSession is idempotent', async () => {
  const pool = fakeSessionPool();
  const token = await createSession({ pool, accountId: ACCOUNT_ID, expiresAt: future() });
  await invalidateSession({ pool, tokenBuffer: token });
  await invalidateSession({ pool, tokenBuffer: token }); // second call must not throw
  assert.equal(pool._sessions[0].invalidated, true);
});

test('invalidateSession on unknown token does not throw', async () => {
  const pool = fakeSessionPool();
  await assert.doesNotReject(() => invalidateSession({ pool, tokenBuffer: Buffer.alloc(32) }));
});

// ---------------------------------------------------------------------------
// deleteExpiredSessions
// ---------------------------------------------------------------------------

test('deleteExpiredSessions removes expired and invalidated rows', async () => {
  const pool = fakeSessionPool();
  const past = new Date(Date.now() - 1000);
  await createSession({ pool, accountId: ACCOUNT_ID, expiresAt: past });
  const token2 = await createSession({ pool, accountId: ACCOUNT_ID, expiresAt: future() });
  await invalidateSession({ pool, tokenBuffer: token2 });
  const token3 = await createSession({ pool, accountId: ACCOUNT_ID, expiresAt: future() });
  assert.equal(pool._sessions.length, 3);
  await deleteExpiredSessions({ pool });
  // Only the valid non-invalidated session remains.
  assert.equal(pool._sessions.filter(s => !s.invalidated && new Date(s.expires_at) > new Date()).length, 1);
});

// ---------------------------------------------------------------------------
// recordFailedAttempt / checkAccountCooldown / clearFailedAttempts
// ---------------------------------------------------------------------------

test('recordFailedAttempt increments counter and sets cooldown at threshold', async () => {
  const pool = fakeSessionPool();
  const maxFailures = 3;
  const cooldownMs = 15 * 60 * 1000;
  for (let i = 0; i < maxFailures - 1; i++) {
    await recordFailedAttempt({ pool, accountId: ACCOUNT_ID, maxFailures, cooldownMs });
    const c = await checkAccountCooldown({ pool, accountId: ACCOUNT_ID });
    assert.equal(c.locked, false);
  }
  await recordFailedAttempt({ pool, accountId: ACCOUNT_ID, maxFailures, cooldownMs });
  const c = await checkAccountCooldown({ pool, accountId: ACCOUNT_ID });
  assert.equal(c.locked, true);
  assert.ok(c.until instanceof Date);
  assert.ok(c.until > new Date());
});

test('clearFailedAttempts resets counter and removes cooldown', async () => {
  const pool = fakeSessionPool();
  const maxFailures = 2;
  const cooldownMs = 60000;
  await recordFailedAttempt({ pool, accountId: ACCOUNT_ID, maxFailures, cooldownMs });
  await recordFailedAttempt({ pool, accountId: ACCOUNT_ID, maxFailures, cooldownMs });
  assert.equal((await checkAccountCooldown({ pool, accountId: ACCOUNT_ID })).locked, true);
  await clearFailedAttempts({ pool, accountId: ACCOUNT_ID });
  assert.equal((await checkAccountCooldown({ pool, accountId: ACCOUNT_ID })).locked, false);
});

test('checkAccountCooldown returns locked=false when no row exists', async () => {
  const pool = fakeSessionPool();
  const result = await checkAccountCooldown({ pool, accountId: 999 });
  assert.equal(result.locked, false);
});

test('checkAccountCooldown returns locked=false when locked_until is in the past', async () => {
  const pool = fakeSessionPool();
  // Insert a row with a past locked_until.
  pool._attempts.push({ id: 1, account_id: ACCOUNT_ID, failed_count: 5, locked_until: new Date(Date.now() - 1000).toISOString().replace('T', ' ').replace('Z', ''), last_attempt: new Date().toISOString() });
  const result = await checkAccountCooldown({ pool, accountId: ACCOUNT_ID });
  assert.equal(result.locked, false);
});

// ---------------------------------------------------------------------------
// Error sanitization
// ---------------------------------------------------------------------------

test('repository functions throw sanitized messages on driver errors', async () => {
  // Each function uses pool.execute or pool.getConnection; both throw here.
  const brokenExecute = async () => { throw Object.assign(new Error('ER_ACCESS_DENIED_ERROR'), { errno: 1045, sqlMessage: 'Access denied for user' }); };
  const brokenPool = {
    execute: brokenExecute,
    async getConnection() {
      return {
        async beginTransaction() { throw new Error('ER_BROKEN_CONNECTION'); },
        async rollback() {},
        release() {},
        execute: brokenExecute,
      };
    },
  };
  const token = Buffer.alloc(32);
  const fns = [
    () => lookupSession({ pool: brokenPool, tokenBuffer: token, idleTimeoutMs: IDLE_MS }),
    () => invalidateSession({ pool: brokenPool, tokenBuffer: token }),
    () => deleteExpiredSessions({ pool: brokenPool }),
    () => checkAccountCooldown({ pool: brokenPool, accountId: 1 }),
    () => clearFailedAttempts({ pool: brokenPool, accountId: 1 }),
    () => createSession({ pool: brokenPool, accountId: 1, expiresAt: future() }),
  ];
  for (const fn of fns) {
    const err = await fn().catch(e => e);
    assert.ok(err instanceof Error, `must throw an Error`);
    // The sanitized message must not contain any driver-level details.
    const msg = err.message;
    assert.ok(!msg.includes('ER_'), `message must not contain driver code: ${msg}`);
    assert.ok(!msg.includes('1045'), `message must not contain errno: ${msg}`);
    assert.ok(!msg.includes('Access denied'), `message must not contain SQL detail: ${msg}`);
    assert.ok(!msg.includes('BROKEN'), `message must not contain internal error: ${msg}`);
  }
});
