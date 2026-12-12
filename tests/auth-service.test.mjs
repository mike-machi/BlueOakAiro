/**
 * Isolated tests for server/auth-service.mjs and server/auth-routes.mjs.
 *
 * Uses fakeSessionPool and injected account rows. No real database, no real HTTP server.
 * Tests call service methods directly and dispatch auth routes via the handler function.
 * These tests verify application-level behavior only; they do not establish
 * real token verification, real session security, or MySQL compatibility.
 *
 * Coverage:
 *   - CSRF enforcement (Origin, sec-fetch-site, X-Requested-With, Content-Type)
 *   - Per-IP throttle (in-process, direct socket address only)
 *   - Per-account DB cooldown
 *   - Email normalization and comparison
 *   - Password verification (real scrypt via injected pool with real hash)
 *   - Session creation, lookup, idle timeout, absolute expiry
 *   - Revocation (logout invalidates session; replayed cookie returns 401)
 *   - Disabled-account per-request check
 *   - Actor ID format ("account:<id>")
 *   - GET /api/auth/me does not extend idle timeout
 *   - Service-unavailable vs signed-out distinction
 *   - Auth outage returns null (→ 401 from content-api, not 503)
 *   - Cookie attributes (HttpOnly, SameSite=Strict, Path=/api, Secure in prod)
 *   - Logout is idempotent
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { Readable } from 'node:stream';
import { hashPassword } from '../server/password.mjs';
import { createAuthService } from '../server/auth-service.mjs';
import { createAuthRoutes } from '../server/auth-routes.mjs';
import { fakeSessionPool } from './helpers/fake-session-db.mjs';

const ORIGIN = 'https://school.example.test';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

async function makeAccount(email = 'admin@school.example.test', password = 'TestPassword!1') {
  const hash = await hashPassword(password);
  return { id: 1, singleton_guard: 0, email, password_hash: hash, disabled: false };
}

function makeService(accountRows = [], envOverrides = {}) {
  const pool = fakeSessionPool({ accountRows });
  const service = createAuthService({
    env: { APP_ORIGIN: ORIGIN, ADMIN_AUTH_MODE: 'password', ...envOverrides },
    pool,
  });
  return { service, pool };
}

/** Build a minimal Node.js IncomingMessage-like Readable for direct service calls. */
function makeReq(method, path, body, origin, cookieValue) {
  const headers = {
    'origin': origin || ORIGIN,
    'x-requested-with': 'XMLHttpRequest',
    ...(body !== undefined ? { 'content-type': 'application/json' } : {}),
    ...(cookieValue ? { 'cookie': `blueoak_admin_session=${cookieValue}` } : {}),
  };
  const bodyBuf = body !== undefined ? Buffer.from(JSON.stringify(body)) : null;
  const stream = bodyBuf ? Readable.from([bodyBuf]) : Readable.from([]);
  Object.assign(stream, { method, url: path, socket: { remoteAddress: '127.0.0.1' }, headers });
  return stream;
}

/** Override specific headers on a req (returns a new req with merged headers). */
function makeReqWithHeaders(method, path, body, extraHeaders) {
  const bodyBuf = body !== undefined ? Buffer.from(JSON.stringify(body)) : null;
  const stream = bodyBuf ? Readable.from([bodyBuf]) : Readable.from([]);
  Object.assign(stream, { method, url: path, socket: { remoteAddress: '127.0.0.1' }, headers: extraHeaders });
  return stream;
}

/** Dispatch a request through createAuthRoutes and collect the response. */
async function dispatch(authRoutes, method, path, body, headers) {
  const req = makeReqWithHeaders(method, path, body, headers);
  const result = { status: null, responseHeaders: {}, body: null };
  const res = {
    headersSent: false,
    _headers: {},
    setHeader(k, v) { this._headers[k.toLowerCase()] = v; },
    writeHead(status, hdrs = {}) {
      result.status = status;
      result.responseHeaders = { ...this._headers, ...Object.fromEntries(Object.entries(hdrs).map(([k, v]) => [k.toLowerCase(), v])) };
      this.headersSent = true;
    },
    end(value) { result.body = value ? JSON.parse(value) : null; },
    destroyed: false,
  };
  const handled = await authRoutes(req, res, new URL(path, ORIGIN).pathname);
  return { handled, ...result };
}

function extractCookieValue(setCookieHeader) {
  if (!setCookieHeader) return null;
  const match = /blueoak_admin_session=([0-9a-f]{64})/.exec(setCookieHeader);
  return match ? match[1] : null;
}

// ---------------------------------------------------------------------------
// CSRF enforcement
// ---------------------------------------------------------------------------

test('login rejects missing X-Requested-With', async () => {
  const account = await makeAccount();
  const { service } = makeService([account]);
  const authRoutes = createAuthRoutes({ authService: service, logger: { error() {} } });
  const r = await dispatch(authRoutes, 'POST', '/api/auth/login',
    { email: account.email, password: 'TestPassword!1' },
    { origin: ORIGIN, 'content-type': 'application/json' } // no x-requested-with
  );
  assert.equal(r.status, 403);
  assert.equal(r.body.error.code, 'CSRF_REQUIRED');
  await service.close();
});

test('login rejects missing Origin', async () => {
  const account = await makeAccount();
  const { service } = makeService([account]);
  const authRoutes = createAuthRoutes({ authService: service, logger: { error() {} } });
  const r = await dispatch(authRoutes, 'POST', '/api/auth/login',
    { email: account.email, password: 'TestPassword!1' },
    { 'x-requested-with': 'XMLHttpRequest', 'content-type': 'application/json' } // no origin
  );
  assert.equal(r.status, 403);
  assert.equal(r.body.error.code, 'ORIGIN_FORBIDDEN');
  await service.close();
});

test('login rejects wrong Origin', async () => {
  const account = await makeAccount();
  const { service } = makeService([account]);
  const authRoutes = createAuthRoutes({ authService: service, logger: { error() {} } });
  const r = await dispatch(authRoutes, 'POST', '/api/auth/login',
    { email: account.email, password: 'TestPassword!1' },
    { origin: 'https://attacker.example.test', 'x-requested-with': 'XMLHttpRequest', 'content-type': 'application/json' }
  );
  assert.equal(r.status, 403);
  assert.equal(r.body.error.code, 'ORIGIN_FORBIDDEN');
  await service.close();
});

test('login rejects sec-fetch-site: cross-site even with correct Origin', async () => {
  const account = await makeAccount();
  const { service } = makeService([account]);
  const authRoutes = createAuthRoutes({ authService: service, logger: { error() {} } });
  const r = await dispatch(authRoutes, 'POST', '/api/auth/login',
    { email: account.email, password: 'TestPassword!1' },
    { origin: ORIGIN, 'x-requested-with': 'XMLHttpRequest', 'content-type': 'application/json', 'sec-fetch-site': 'cross-site' }
  );
  assert.equal(r.status, 403);
  assert.equal(r.body.error.code, 'ORIGIN_FORBIDDEN');
  await service.close();
});

test('login rejects wrong Content-Type', async () => {
  const account = await makeAccount();
  const { service } = makeService([account]);
  const authRoutes = createAuthRoutes({ authService: service, logger: { error() {} } });
  const r = await dispatch(authRoutes, 'POST', '/api/auth/login',
    { email: account.email, password: 'TestPassword!1' },
    { origin: ORIGIN, 'x-requested-with': 'XMLHttpRequest', 'content-type': 'text/plain' }
  );
  assert.equal(r.status, 415);
  assert.equal(r.body.error.code, 'JSON_REQUIRED');
  await service.close();
});

test('GET /api/auth/me requires X-Requested-With but not Origin', async () => {
  const { service } = makeService();
  const authRoutes = createAuthRoutes({ authService: service, logger: { error() {} } });
  // Missing X-Requested-With → 403
  const r1 = await dispatch(authRoutes, 'GET', '/api/auth/me', undefined, {});
  assert.equal(r1.status, 403);
  assert.equal(r1.body.error.code, 'CSRF_REQUIRED');
  // With X-Requested-With but no Origin → 200 (read-only)
  const r2 = await dispatch(authRoutes, 'GET', '/api/auth/me', undefined, { 'x-requested-with': 'XMLHttpRequest' });
  assert.equal(r2.status, 200);
  await service.close();
});

test('logout requires X-Requested-With and Origin', async () => {
  const { service } = makeService();
  const authRoutes = createAuthRoutes({ authService: service, logger: { error() {} } });
  const r = await dispatch(authRoutes, 'POST', '/api/auth/logout', {},
    { 'x-requested-with': 'XMLHttpRequest', 'content-type': 'application/json' } // no origin
  );
  assert.equal(r.status, 403);
  assert.equal(r.body.error.code, 'ORIGIN_FORBIDDEN');
  await service.close();
});

// ---------------------------------------------------------------------------
// Login success and cookie attributes
// ---------------------------------------------------------------------------

test('successful login returns 200 and Set-Cookie with correct attributes', async () => {
  const account = await makeAccount();
  const { service } = makeService([account]);
  const authRoutes = createAuthRoutes({ authService: service, logger: { error() {} } });
  const r = await dispatch(authRoutes, 'POST', '/api/auth/login',
    { email: account.email, password: 'TestPassword!1' },
    { origin: ORIGIN, 'x-requested-with': 'XMLHttpRequest', 'content-type': 'application/json' }
  );
  assert.equal(r.status, 200);
  assert.equal(r.body.ok, true);
  const cookie = r.responseHeaders['set-cookie'];
  assert.ok(cookie, 'Set-Cookie must be present');
  assert.ok(cookie.includes('HttpOnly'), 'must be HttpOnly');
  assert.ok(cookie.includes('SameSite=Strict'), 'must be SameSite=Strict');
  assert.ok(cookie.includes('Path=/api'), 'must be Path=/api');
  assert.ok(cookie.includes('Secure'), 'must be Secure for HTTPS origin');
  const match = /blueoak_admin_session=([0-9a-f]{64})/.exec(cookie);
  assert.ok(match, 'cookie value must be 64 hex chars');
  await service.close();
});

test('login with http://localhost origin omits Secure flag', async () => {
  const account = await makeAccount();
  const localOrigin = 'http://localhost:5173';
  const { service } = makeService([account], { APP_ORIGIN: localOrigin });
  const authRoutes = createAuthRoutes({ authService: service, logger: { error() {} } });
  const r = await dispatch(authRoutes, 'POST', '/api/auth/login',
    { email: account.email, password: 'TestPassword!1' },
    { origin: localOrigin, 'x-requested-with': 'XMLHttpRequest', 'content-type': 'application/json' }
  );
  assert.equal(r.status, 200);
  const cookie = r.responseHeaders['set-cookie'];
  assert.ok(!cookie.includes('Secure'), 'must NOT be Secure for localhost');
  await service.close();
});

// ---------------------------------------------------------------------------
// Invalid credentials
// ---------------------------------------------------------------------------

test('wrong password returns 401 INVALID_CREDENTIALS', async () => {
  const account = await makeAccount();
  const { service } = makeService([account]);
  const authRoutes = createAuthRoutes({ authService: service, logger: { error() {} } });
  const r = await dispatch(authRoutes, 'POST', '/api/auth/login',
    { email: account.email, password: 'WrongPassword!1' },
    { origin: ORIGIN, 'x-requested-with': 'XMLHttpRequest', 'content-type': 'application/json' }
  );
  assert.equal(r.status, 401);
  assert.equal(r.body.error.code, 'INVALID_CREDENTIALS');
  await service.close();
});

test('wrong email returns 401 INVALID_CREDENTIALS (no account enumeration)', async () => {
  const account = await makeAccount();
  const { service } = makeService([account]);
  const authRoutes = createAuthRoutes({ authService: service, logger: { error() {} } });
  const r = await dispatch(authRoutes, 'POST', '/api/auth/login',
    { email: 'nobody@example.test', password: 'TestPassword!1' },
    { origin: ORIGIN, 'x-requested-with': 'XMLHttpRequest', 'content-type': 'application/json' }
  );
  assert.equal(r.status, 401);
  assert.equal(r.body.error.code, 'INVALID_CREDENTIALS');
  assert.equal(r.body.error.message, 'Invalid credentials.');
  await service.close();
});

test('no account at all returns 401 INVALID_CREDENTIALS', async () => {
  const { service } = makeService([]);
  const authRoutes = createAuthRoutes({ authService: service, logger: { error() {} } });
  const r = await dispatch(authRoutes, 'POST', '/api/auth/login',
    { email: 'admin@school.example.test', password: 'TestPassword!1' },
    { origin: ORIGIN, 'x-requested-with': 'XMLHttpRequest', 'content-type': 'application/json' }
  );
  assert.equal(r.status, 401);
  assert.equal(r.body.error.code, 'INVALID_CREDENTIALS');
  await service.close();
});

// ---------------------------------------------------------------------------
// Email normalization
// ---------------------------------------------------------------------------

test('login succeeds with email in different case (normalized)', async () => {
  const account = await makeAccount('Admin@School.Example.Test');
  const { service } = makeService([account]);
  const authRoutes = createAuthRoutes({ authService: service, logger: { error() {} } });
  const r = await dispatch(authRoutes, 'POST', '/api/auth/login',
    { email: 'admin@school.example.test', password: 'TestPassword!1' },
    { origin: ORIGIN, 'x-requested-with': 'XMLHttpRequest', 'content-type': 'application/json' }
  );
  assert.equal(r.status, 200);
  await service.close();
});

test('login succeeds with leading/trailing whitespace in submitted email', async () => {
  const account = await makeAccount('admin@school.example.test');
  const { service } = makeService([account]);
  const authRoutes = createAuthRoutes({ authService: service, logger: { error() {} } });
  const r = await dispatch(authRoutes, 'POST', '/api/auth/login',
    { email: '  admin@school.example.test  ', password: 'TestPassword!1' },
    { origin: ORIGIN, 'x-requested-with': 'XMLHttpRequest', 'content-type': 'application/json' }
  );
  assert.equal(r.status, 200);
  await service.close();
});

// ---------------------------------------------------------------------------
// Disabled account
// ---------------------------------------------------------------------------

test('disabled account returns 401 INVALID_CREDENTIALS on login', async () => {
  const account = { ...(await makeAccount()), disabled: true };
  const { service } = makeService([account]);
  const authRoutes = createAuthRoutes({ authService: service, logger: { error() {} } });
  const r = await dispatch(authRoutes, 'POST', '/api/auth/login',
    { email: account.email, password: 'TestPassword!1' },
    { origin: ORIGIN, 'x-requested-with': 'XMLHttpRequest', 'content-type': 'application/json' }
  );
  assert.equal(r.status, 401);
  assert.equal(r.body.error.code, 'INVALID_CREDENTIALS');
  await service.close();
});

test('authorizeAdmin returns null when account is disabled after session was created', async () => {
  const account = await makeAccount();
  const { service } = makeService([account]);
  const loginReq = makeReq('POST', '/api/auth/login', { email: account.email, password: 'TestPassword!1' }, ORIGIN);
  const loginResult = await service.login(loginReq);
  const cookie = extractCookieValue(loginResult.cookie);
  account.disabled = true;
  const authReq = makeReq('GET', '/api/admin/snapshot', undefined, ORIGIN, cookie);
  const actor = await service.authorizeAdmin(authReq);
  assert.equal(actor, null);
  await service.close();
});

// ---------------------------------------------------------------------------
// Session lifecycle: create → authenticate → logout → replay
// ---------------------------------------------------------------------------

test('full session lifecycle: login → me → protected → logout → replay returns null', async () => {
  const account = await makeAccount();
  const { service } = makeService([account]);
  const loginReq = makeReq('POST', '/api/auth/login', { email: account.email, password: 'TestPassword!1' }, ORIGIN);
  const loginResult = await service.login(loginReq);
  const cookie = extractCookieValue(loginResult.cookie);
  assert.ok(cookie, 'login must return a session cookie');

  // getSession returns authenticated.
  const meReq = makeReq('GET', '/api/auth/me', undefined, ORIGIN, cookie);
  const session = await service.getSession(meReq, { updateLastSeen: false });
  assert.equal(session.authenticated, true);
  assert.equal(session.email, account.email);

  // authorizeAdmin returns actor with correct id format.
  const authReq = makeReq('GET', '/api/admin/snapshot', undefined, ORIGIN, cookie);
  const actor = await service.authorizeAdmin(authReq);
  assert.ok(actor);
  assert.equal(actor.id, `account:${account.id}`);
  assert.ok(Array.isArray(actor.permissions));
  assert.ok(actor.permissions.includes('content:read'));
  assert.ok(actor.permissions.includes('content:write'));
  assert.ok(actor.permissions.includes('content:publish'));

  // Logout.
  const logoutReq = makeReq('POST', '/api/auth/logout', {}, ORIGIN, cookie);
  await service.logout(logoutReq);

  // Replay: authorizeAdmin must return null.
  const replayReq = makeReq('GET', '/api/admin/snapshot', undefined, ORIGIN, cookie);
  const replayActor = await service.authorizeAdmin(replayReq);
  assert.equal(replayActor, null);
  await service.close();
});

// ---------------------------------------------------------------------------
// Idle timeout
// ---------------------------------------------------------------------------

test('authorizeAdmin returns null when idle timeout exceeded', async () => {
  const account = await makeAccount();
  const { service, pool } = makeService([account], { SESSION_IDLE_TIMEOUT_SECONDS: '60' });
  const loginReq = makeReq('POST', '/api/auth/login', { email: account.email, password: 'TestPassword!1' }, ORIGIN);
  const loginResult = await service.login(loginReq);
  const cookie = extractCookieValue(loginResult.cookie);
  // Set last_seen_at to 61 seconds ago.
  const session = pool._sessions[pool._sessions.length - 1];
  session.last_seen_at = new Date(Date.now() - 61000).toISOString().replace('T', ' ').replace('Z', '');
  const authReq = makeReq('GET', '/api/admin/snapshot', undefined, ORIGIN, cookie);
  const actor = await service.authorizeAdmin(authReq);
  assert.equal(actor, null);
  await service.close();
});

// ---------------------------------------------------------------------------
// GET /api/auth/me does not extend idle timeout
// ---------------------------------------------------------------------------

test('getSession with updateLastSeen=false does not update last_seen_at', async () => {
  const account = await makeAccount();
  const { service, pool } = makeService([account]);
  const loginReq = makeReq('POST', '/api/auth/login', { email: account.email, password: 'TestPassword!1' }, ORIGIN);
  const loginResult = await service.login(loginReq);
  const cookie = extractCookieValue(loginResult.cookie);
  const before = pool._sessions[pool._sessions.length - 1].last_seen_at;
  await new Promise(r => setTimeout(r, 10));
  const meReq = makeReq('GET', '/api/auth/me', undefined, ORIGIN, cookie);
  await service.getSession(meReq, { updateLastSeen: false });
  const after = pool._sessions[pool._sessions.length - 1].last_seen_at;
  assert.equal(before, after);
  await service.close();
});

// ---------------------------------------------------------------------------
// Per-account DB cooldown
// ---------------------------------------------------------------------------

test('account is locked after maxFailures consecutive failures', async () => {
  const account = await makeAccount();
  const { service } = makeService([account], { AUTH_MAX_FAILURES: '3', AUTH_COOLDOWN_SECONDS: '900' });
  const authRoutes = createAuthRoutes({ authService: service, logger: { error() {} } });
  const headers = { origin: ORIGIN, 'x-requested-with': 'XMLHttpRequest', 'content-type': 'application/json' };
  for (let i = 0; i < 3; i++) {
    await dispatch(authRoutes, 'POST', '/api/auth/login', { email: account.email, password: 'WrongPassword!1' }, headers);
  }
  const r = await dispatch(authRoutes, 'POST', '/api/auth/login', { email: account.email, password: 'TestPassword!1' }, headers);
  assert.equal(r.status, 429);
  assert.equal(r.body.error.code, 'ACCOUNT_LOCKED');
  await service.close();
});

test('successful login clears failure counter', async () => {
  const account = await makeAccount();
  const { service } = makeService([account], { AUTH_MAX_FAILURES: '5', AUTH_COOLDOWN_SECONDS: '900' });
  const authRoutes = createAuthRoutes({ authService: service, logger: { error() {} } });
  const headers = { origin: ORIGIN, 'x-requested-with': 'XMLHttpRequest', 'content-type': 'application/json' };
  for (let i = 0; i < 2; i++) {
    await dispatch(authRoutes, 'POST', '/api/auth/login', { email: account.email, password: 'WrongPassword!1' }, headers);
  }
  const r = await dispatch(authRoutes, 'POST', '/api/auth/login', { email: account.email, password: 'TestPassword!1' }, headers);
  assert.equal(r.status, 200);
  const r2 = await dispatch(authRoutes, 'POST', '/api/auth/login', { email: account.email, password: 'WrongPassword!1' }, headers);
  assert.equal(r2.status, 401);
  assert.equal(r2.body.error.code, 'INVALID_CREDENTIALS');
  await service.close();
});

// ---------------------------------------------------------------------------
// Per-IP throttle
// ---------------------------------------------------------------------------

test('per-IP throttle blocks after AUTH_IP_MAX_ATTEMPTS', async () => {
  const account = await makeAccount();
  const { service } = makeService([account], { AUTH_IP_MAX_ATTEMPTS: '3', AUTH_IP_WINDOW_SECONDS: '60' });
  const authRoutes = createAuthRoutes({ authService: service, logger: { error() {} } });
  const headers = { origin: ORIGIN, 'x-requested-with': 'XMLHttpRequest', 'content-type': 'application/json' };
  for (let i = 0; i < 3; i++) {
    await dispatch(authRoutes, 'POST', '/api/auth/login', { email: account.email, password: 'WrongPassword!1' }, headers);
  }
  const r = await dispatch(authRoutes, 'POST', '/api/auth/login', { email: account.email, password: 'TestPassword!1' }, headers);
  assert.equal(r.status, 429);
  assert.equal(r.body.error.code, 'RATE_LIMITED');
  await service.close();
});

// ---------------------------------------------------------------------------
// Logout idempotency
// ---------------------------------------------------------------------------

test('logout is idempotent: second logout returns 200', async () => {
  const account = await makeAccount();
  const { service } = makeService([account]);
  const authRoutes = createAuthRoutes({ authService: service, logger: { error() {} } });
  const loginReq = makeReq('POST', '/api/auth/login', { email: account.email, password: 'TestPassword!1' }, ORIGIN);
  const loginResult = await service.login(loginReq);
  const cookie = extractCookieValue(loginResult.cookie);
  const logoutHeaders = { origin: ORIGIN, 'x-requested-with': 'XMLHttpRequest', 'content-type': 'application/json', cookie: `blueoak_admin_session=${cookie}` };
  const r1 = await dispatch(authRoutes, 'POST', '/api/auth/logout', {}, logoutHeaders);
  assert.equal(r1.status, 200);
  const r2 = await dispatch(authRoutes, 'POST', '/api/auth/logout', {}, logoutHeaders);
  assert.equal(r2.status, 200);
  await service.close();
});

test('logout with no cookie returns 200 and clears cookie', async () => {
  const { service } = makeService();
  const authRoutes = createAuthRoutes({ authService: service, logger: { error() {} } });
  const r = await dispatch(authRoutes, 'POST', '/api/auth/logout', {},
    { origin: ORIGIN, 'x-requested-with': 'XMLHttpRequest', 'content-type': 'application/json' }
  );
  assert.equal(r.status, 200);
  const cookie = r.responseHeaders['set-cookie'];
  assert.ok(cookie.includes('Max-Age=0'), 'clear cookie must have Max-Age=0');
  await service.close();
});

// ---------------------------------------------------------------------------
// Service-unavailable vs signed-out distinction
// ---------------------------------------------------------------------------

test('getSession returns serviceUnavailable=true when DB throws', async () => {
  const brokenPool = { async execute() { throw new Error('DB_BROKEN'); }, async end() {} };
  const service = createAuthService({ env: { APP_ORIGIN: ORIGIN }, pool: brokenPool });
  const req = makeReq('GET', '/api/auth/me', undefined, ORIGIN, 'a'.repeat(64));
  const result = await service.getSession(req, { updateLastSeen: false });
  assert.equal(result.authenticated, false);
  assert.equal(result.serviceUnavailable, true);
  await service.close();
});

test('authorizeAdmin returns null (not throw) when DB throws', async () => {
  const brokenPool = { async execute() { throw new Error('DB_BROKEN'); }, async end() {} };
  const service = createAuthService({ env: { APP_ORIGIN: ORIGIN }, pool: brokenPool });
  const req = makeReq('GET', '/api/admin/snapshot', undefined, ORIGIN, 'a'.repeat(64));
  const actor = await service.authorizeAdmin(req);
  assert.equal(actor, null);
  await service.close();
});

test('GET /api/auth/me returns 503 AUTH_UNAVAILABLE when service is unavailable', async () => {
  const brokenPool = { async execute() { throw new Error('DB_BROKEN'); }, async end() {} };
  const service = createAuthService({ env: { APP_ORIGIN: ORIGIN }, pool: brokenPool });
  const authRoutes = createAuthRoutes({ authService: service, logger: { error() {} } });
  // Must include a syntactically valid cookie so lookupSession is actually called.
  const r = await dispatch(authRoutes, 'GET', '/api/auth/me', undefined, {
    'x-requested-with': 'XMLHttpRequest',
    'cookie': `blueoak_admin_session=${'a'.repeat(64)}`,
  });
  assert.equal(r.status, 503);
  assert.equal(r.body.error.code, 'AUTH_UNAVAILABLE');
  await service.close();
});

// ---------------------------------------------------------------------------
// Method enforcement
// ---------------------------------------------------------------------------

test('GET /api/auth/login returns 405', async () => {
  const { service } = makeService();
  const authRoutes = createAuthRoutes({ authService: service, logger: { error() {} } });
  const r = await dispatch(authRoutes, 'GET', '/api/auth/login', undefined, { 'x-requested-with': 'XMLHttpRequest' });
  assert.equal(r.status, 405);
  await service.close();
});

test('GET /api/auth/logout returns 405', async () => {
  const { service } = makeService();
  const authRoutes = createAuthRoutes({ authService: service, logger: { error() {} } });
  const r = await dispatch(authRoutes, 'GET', '/api/auth/logout', undefined, { 'x-requested-with': 'XMLHttpRequest' });
  assert.equal(r.status, 405);
  await service.close();
});

// ---------------------------------------------------------------------------
// Non-auth paths are not handled
// ---------------------------------------------------------------------------

test('auth routes return false for non-auth paths', async () => {
  const { service } = makeService();
  const authRoutes = createAuthRoutes({ authService: service, logger: { error() {} } });
  const req = makeReq('GET', '/api/content-status', undefined, ORIGIN);
  const result = { handled: null };
  const res = { writeHead() {}, end() {}, headersSent: false, destroyed: false };
  result.handled = await authRoutes(req, res, '/api/content-status');
  assert.equal(result.handled, false);
  await service.close();
});

// ---------------------------------------------------------------------------
// Cache-Control: no-store on all auth responses
// ---------------------------------------------------------------------------

test('all auth responses include Cache-Control: no-store', async () => {
  const account = await makeAccount();
  const { service } = makeService([account]);
  const authRoutes = createAuthRoutes({ authService: service, logger: { error() {} } });
  const cases = [
    ['GET', '/api/auth/me', undefined, { 'x-requested-with': 'XMLHttpRequest' }],
    ['POST', '/api/auth/login', { email: account.email, password: 'TestPassword!1' },
      { origin: ORIGIN, 'x-requested-with': 'XMLHttpRequest', 'content-type': 'application/json' }],
  ];
  for (const [method, path, body, headers] of cases) {
    const r = await dispatch(authRoutes, method, path, body, headers);
    assert.equal(r.responseHeaders['cache-control'], 'no-store', `${path} must have Cache-Control: no-store`);
  }
  await service.close();
});

// ---------------------------------------------------------------------------
// One-session-per-account: second login invalidates first session
// ---------------------------------------------------------------------------

test('second login invalidates first session', async () => {
  const account = await makeAccount();
  const { service } = makeService([account]);
  const loginReq1 = makeReq('POST', '/api/auth/login', { email: account.email, password: 'TestPassword!1' }, ORIGIN);
  const result1 = await service.login(loginReq1);
  const cookie1 = extractCookieValue(result1.cookie);

  const loginReq2 = makeReq('POST', '/api/auth/login', { email: account.email, password: 'TestPassword!1' }, ORIGIN);
  await service.login(loginReq2);

  // First session must now be invalid.
  const authReq = makeReq('GET', '/api/admin/snapshot', undefined, ORIGIN, cookie1);
  const actor = await service.authorizeAdmin(authReq);
  assert.equal(actor, null);
  await service.close();
});
