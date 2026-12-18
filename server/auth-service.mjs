/**
 * Auth service factory.
 *
 * createAuthService({ env, pool? }) returns an auth service with:
 *   login(req)         — verifies credentials, issues session cookie
 *   logout(req)        — invalidates session, clears cookie
 *   getSession(req)    — returns session info without extending idle timeout
 *   authorizeAdmin(req) — returns actor or null; satisfies content-api.mjs contract
 *   close()            — closes the owned pool (if any); no-op if pool was injected
 *
 * Design:
 *   - One lazy, owned auth pool created on first use. No pool is created at module
 *     import time. If a pool is injected (for tests), it is used directly and never
 *     closed by this service.
 *   - All DB errors produce sanitized 503 responses; invalid/missing sessions produce 401.
 *     The UI can distinguish these via the error code field.
 *   - Email comparison is case-insensitive (normalized to lower-case on both sides).
 *   - Password verification uses the real scrypt verifyPassword. For invalid-account
 *     cases a dummy hash is verified to provide comparable timing work.
 *   - Per-account failure/cooldown is DB-backed (survives restarts).
 *   - Per-IP throttling is in-process (bounded map, does not trust forwarded headers).
 *   - A hashing-concurrency semaphore prevents resource exhaustion under parallel login storms.
 *   - Session defaults: 8-hour absolute lifetime, 30-minute idle timeout, one active session.
 *   - Status polling (GET /api/auth/me) does not extend idle lifetime.
 *   - Secure/HttpOnly/SameSite=Strict cookie; Secure omitted only for http://localhost dev.
 *   - Cookie Path=/api so it is not sent with static asset or SPA requests.
 *
 * CSRF protection for login, logout, and all authenticated mutations:
 *   - Exact configured Origin header required (missing → rejected).
 *   - sec-fetch-site: cross-site rejected.
 *   - Content-Type: application/json required on POST/PUT/PATCH/DELETE.
 *   - Custom header X-Requested-With: XMLHttpRequest required on all auth routes.
 *   - No permissive CORS headers are emitted.
 *   Missing-header handling:
 *     - Missing Origin on a mutating request → 403 ORIGIN_FORBIDDEN.
 *     - sec-fetch-site present and cross-site → 403 ORIGIN_FORBIDDEN (even if Origin matches).
 *     - Missing X-Requested-With → 403 CSRF_REQUIRED.
 *     - Missing Content-Type on POST → 415 JSON_REQUIRED.
 *   GET /api/auth/me is read-only; it requires X-Requested-With but not Origin or Content-Type.
 *
 * Actor ID format: "account:<id>" — stable, server-derived, distinguishable from future
 * OAuth actor IDs in the audit ledger. Never the token, email, or session ID.
 */

import { randomBytes } from 'node:crypto';
import { createAccountManagement, accountUser } from './mysql/account-management.mjs';
import { createMysqlPool } from './mysql/connection.mjs';
import { verifyPassword, hashPassword } from './password.mjs';
import { ADMIN_PERMISSIONS } from './admin-policy.mjs';
import {
  createSession,
  lookupSession,
  invalidateSession,
  deleteExpiredSessions,
  recordFailedAttempt,
  checkAccountCooldown,
  clearFailedAttempts,
} from './mysql/session-repository.mjs';

// ---------------------------------------------------------------------------
// Constants (all injectable via env)
// ---------------------------------------------------------------------------

const DEFAULT_SESSION_MAX_AGE_SECONDS = 8 * 60 * 60;       // 8 hours
const DEFAULT_IDLE_TIMEOUT_SECONDS    = 30 * 60;            // 30 minutes
const DEFAULT_MAX_FAILURES            = 5;                  // per-account DB cooldown threshold
const DEFAULT_COOLDOWN_SECONDS        = 15 * 60;            // 15-minute account cooldown
const DEFAULT_IP_MAX_ATTEMPTS         = 20;                 // per-IP in-process window
const DEFAULT_IP_WINDOW_MS            = 15 * 60 * 1000;     // 15-minute IP window
const MAX_IP_MAP_SIZE                 = 4096;
const MAX_HASH_CONCURRENCY            = 4;                  // simultaneous scrypt operations
const LOGIN_BODY_LIMIT                = 4096;               // bytes; well above any valid login body
const COOKIE_NAME                     = 'blueoak_admin_session';

// A dummy hash used for constant-time work when no account exists.
// Pre-computed once at module load; never used for real verification.
let _dummyHash = null;
async function getDummyHash() {
  if (!_dummyHash) _dummyHash = await hashPassword('DummyConstantTimeWork!1');
  return _dummyHash;
}

// ---------------------------------------------------------------------------
// CSRF helpers
// ---------------------------------------------------------------------------

/**
 * Enforce CSRF controls for auth routes.
 *
 * For mutating requests (POST/PUT/PATCH/DELETE):
 *   - Origin must exactly match APP_ORIGIN.
 *   - sec-fetch-site must not be 'cross-site'.
 *   - Content-Type must be application/json.
 *   - X-Requested-With must be 'XMLHttpRequest'.
 *
 * For read requests (GET):
 *   - X-Requested-With must be 'XMLHttpRequest'.
 *   - Origin and Content-Type are not required.
 *
 * Returns null on success, or an AuthError to send.
 */
function checkAuthCsrf(req, appOrigin, isWrite) {
  const xrw = req.headers['x-requested-with'];
  if (xrw !== 'XMLHttpRequest') {
    return new AuthError(403, 'CSRF_REQUIRED', 'This endpoint requires X-Requested-With: XMLHttpRequest.');
  }
  if (!isWrite) return null;
  // Reject cross-site Fetch Metadata unconditionally, even if Origin matches.
  if (req.headers['sec-fetch-site'] === 'cross-site') {
    return new AuthError(403, 'ORIGIN_FORBIDDEN', 'Cross-site requests are not permitted.');
  }
  const origin = req.headers['origin'];
  if (!origin) {
    return new AuthError(403, 'ORIGIN_FORBIDDEN', 'Origin header is required for this request.');
  }
  if (origin !== appOrigin) {
    return new AuthError(403, 'ORIGIN_FORBIDDEN', 'This request did not originate from the approved site.');
  }
  const ct = req.headers['content-type'] || '';
  if (!/^application\/json(?:\s*;|$)/i.test(ct)) {
    return new AuthError(415, 'JSON_REQUIRED', 'Send application/json.');
  }
  return null;
}

// ---------------------------------------------------------------------------
// Per-IP in-process throttle (does not trust forwarded headers)
// ---------------------------------------------------------------------------

class IpThrottle {
  constructor(maxAttempts, windowMs) {
    this._max = maxAttempts;
    this._window = windowMs;
    this._map = new Map();
  }
  /** Returns true if the IP is over the limit. */
  check(req) {
    // Use only the direct socket address; never trust X-Forwarded-For or similar.
    const ip = req.socket?.remoteAddress || 'unknown';
    const now = Date.now();
    let entry = this._map.get(ip);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + this._window };
      this._map.set(ip, entry);
    }
    // Evict oldest entries if map grows too large.
    if (this._map.size > MAX_IP_MAP_SIZE) {
      const oldest = this._map.keys().next().value;
      this._map.delete(oldest);
    }
    entry.count++;
    return entry.count > this._max;
  }
  /** Reset counter for an IP on successful login. */
  reset(req) {
    const ip = req.socket?.remoteAddress || 'unknown';
    this._map.delete(ip);
  }
}

// ---------------------------------------------------------------------------
// Hashing concurrency semaphore
// ---------------------------------------------------------------------------

class HashSemaphore {
  constructor(limit) {
    this._limit = limit;
    this._active = 0;
    this._queue = [];
  }
  async run(fn) {
    if (this._active >= this._limit) {
      await new Promise(resolve => this._queue.push(resolve));
    }
    this._active++;
    try {
      return await fn();
    } finally {
      this._active--;
      if (this._queue.length) this._queue.shift()();
    }
  }
}

// ---------------------------------------------------------------------------
// AuthError
// ---------------------------------------------------------------------------

class AuthError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

// ---------------------------------------------------------------------------
// JSON body reader (bounded)
// ---------------------------------------------------------------------------

function readLoginBody(req) {
  return new Promise((resolve, reject) => {
    const ct = req.headers['content-type'] || '';
    if (!/^application\/json(?:\s*;|$)/i.test(ct)) {
      return reject(new AuthError(415, 'JSON_REQUIRED', 'Send application/json.'));
    }
    const len = req.headers['content-length'];
    if (len && (!/^\d+$/.test(len) || Number(len) > LOGIN_BODY_LIMIT)) {
      req.resume();
      return reject(new AuthError(413, 'BODY_TOO_LARGE', 'Login request body is too large.'));
    }
    const chunks = [];
    let size = 0;
    let settled = false;
    const settle = (fn, v) => { if (!settled) { settled = true; fn(v); } };
    const timer = setTimeout(() => settle(reject, new AuthError(408, 'REQUEST_TIMEOUT', 'Login request timed out.')), 10000);
    timer.unref?.();
    req.on('data', chunk => {
      if (settled) return;
      size += chunk.length;
      if (size > LOGIN_BODY_LIMIT) {
        chunks.length = 0;
        settle(reject, new AuthError(413, 'BODY_TOO_LARGE', 'Login request body is too large.'));
      } else {
        chunks.push(chunk);
      }
    });
    req.on('end', () => {
      if (settled) return;
      clearTimeout(timer);
      try {
        settle(resolve, JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        settle(reject, new AuthError(400, 'INVALID_JSON', 'Request body must be valid JSON.'));
      }
    });
    req.on('error', () => settle(reject, new AuthError(400, 'REQUEST_INTERRUPTED', 'Request was interrupted.')));
    req.on('aborted', () => settle(reject, new AuthError(400, 'REQUEST_ABORTED', 'Request was interrupted.')));
  });
}

// ---------------------------------------------------------------------------
// Cookie helpers
// ---------------------------------------------------------------------------

function parseCookie(header) {
  if (!header) return {};
  return Object.fromEntries(
    header.split(';').map(s => s.trim().split('=').map(p => decodeURIComponent(p.trim()))),
  );
}

function buildSetCookie(token, maxAge, appOrigin, clear = false) {
  const hex = clear ? '' : token.toString('hex');
  const age = clear ? 0 : maxAge;
  const isLocalhost = appOrigin.startsWith('http://localhost') ||
    appOrigin.startsWith('http://127.0.0.1') ||
    appOrigin.startsWith('http://[::1]');
  const secure = isLocalhost ? '' : '; Secure';
  return `${COOKIE_NAME}=${hex}; HttpOnly${secure}; SameSite=Strict; Path=/api; Max-Age=${age}`;
}

// ---------------------------------------------------------------------------
// Response helper
// ---------------------------------------------------------------------------

function send(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(JSON.stringify(payload));
}

// ---------------------------------------------------------------------------
// Factory
// ---------------------------------------------------------------------------

/**
 * createAuthService({ env, pool? })
 *
 * @param {object}  env   - environment variables (default: process.env)
 * @param {object}  [pool] - injected pool for tests; if omitted, a lazy owned pool is created
 * @returns auth service object
 */
export function createAuthService({ env = process.env, pool: injectedPool } = {}) {
  // Validate required config eagerly so misconfiguration fails at startup, not first request.
  const appOrigin = resolveAppOrigin(env);
  const sessionMaxAge = resolveInt(env.SESSION_MAX_AGE_SECONDS, DEFAULT_SESSION_MAX_AGE_SECONDS, 300, 86400, 'SESSION_MAX_AGE_SECONDS');
  const idleTimeout   = resolveInt(env.SESSION_IDLE_TIMEOUT_SECONDS, DEFAULT_IDLE_TIMEOUT_SECONDS, 60, 86400, 'SESSION_IDLE_TIMEOUT_SECONDS');
  const maxFailures   = resolveInt(env.AUTH_MAX_FAILURES, DEFAULT_MAX_FAILURES, 1, 100, 'AUTH_MAX_FAILURES');
  const cooldownMs    = resolveInt(env.AUTH_COOLDOWN_SECONDS, DEFAULT_COOLDOWN_SECONDS, 30, 3600, 'AUTH_COOLDOWN_SECONDS') * 1000;
  const ipMax         = resolveInt(env.AUTH_IP_MAX_ATTEMPTS, DEFAULT_IP_MAX_ATTEMPTS, 1, 500, 'AUTH_IP_MAX_ATTEMPTS');
  const ipWindowMs    = resolveInt(env.AUTH_IP_WINDOW_SECONDS, DEFAULT_IP_WINDOW_MS / 1000, 30, 3600, 'AUTH_IP_WINDOW_SECONDS') * 1000;

  let _ownedPool = null;
  const getPool = () => {
    if (injectedPool) return injectedPool;
    if (!_ownedPool) _ownedPool = createMysqlPool(env);
    return _ownedPool;
  };

  const ipThrottle = new IpThrottle(ipMax, ipWindowMs);
  const hashSem    = new HashSemaphore(MAX_HASH_CONCURRENCY);

  // ---------------------------------------------------------------------------
  // login(req) → { cookie, ok } | throws AuthError
  // ---------------------------------------------------------------------------
  async function login(req) {
    // CSRF check first (before reading body).
    const csrfErr = checkAuthCsrf(req, appOrigin, true);
    if (csrfErr) throw csrfErr;

    // Per-IP throttle (in-process, direct socket address only).
    if (ipThrottle.check(req)) {
      throw new AuthError(429, 'RATE_LIMITED', 'Too many login attempts. Try again later.');
    }

    const body = await readLoginBody(req);

    // Input validation.
    if (!body || Array.isArray(body) || typeof body !== 'object' || Object.keys(body).some(k=>!['email','password'].includes(k)) || typeof body.email !== 'string' || typeof body.password !== 'string') {
      throw new AuthError(400, 'INVALID_INPUT', 'Email and password are required.');
    }
    const email    = body.email.trim().toLowerCase();
    const password = body.password;
    if (!email || email.length > 254 || !email.includes('@')) {
      throw new AuthError(400, 'INVALID_INPUT', 'A valid email address is required.');
    }
    if (!password || password.length > 1024) {
      throw new AuthError(400, 'INVALID_INPUT', 'Password is required and must not exceed 1024 characters.');
    }

    const pool = getPool();

    // Look up the singleton account.
    let account = null;
    try {
      const [rows] = await pool.execute(
        'SELECT a.id, a.email, a.password_hash, a.disabled, p.display_name, p.access_role, p.activated FROM admin_accounts a JOIN admin_account_profiles p ON p.account_id = a.id WHERE LOWER(TRIM(a.email)) = ?',
        [email],
      );
      if (rows.length) account = rows[0];
    } catch {
      throw new AuthError(503, 'AUTH_UNAVAILABLE', 'Authentication service is temporarily unavailable.');
    }

    // Per-account DB cooldown check (before hashing to avoid wasted work).
    if (account) {
      let cooldown;
      try {
        cooldown = await checkAccountCooldown({ pool, accountId: account.id });
      } catch {
        throw new AuthError(503, 'AUTH_UNAVAILABLE', 'Authentication service is temporarily unavailable.');
      }
      if (cooldown.locked) {
        throw new AuthError(429, 'ACCOUNT_LOCKED', 'Too many failed attempts. Try again later.');
      }
    }

    // Password verification — always do comparable work even when no account exists.
    // This prevents timing-based account enumeration.
    let verified = false;
    if (account) {
      verified = await hashSem.run(() => verifyPassword(password, account.password_hash));
    } else {
      // No account: verify against dummy hash for comparable timing.
      await hashSem.run(async () => verifyPassword(password, await getDummyHash()));
    }

    // Normalize stored email for comparison.
    const emailMatch = account && account.email.trim().toLowerCase() === email;

    if (!account || account.disabled || !Number(account.activated) || !['owner','admin'].includes(account.access_role) || !emailMatch || !verified) {
      // Record failure against account if one exists (DB-backed cooldown).
      if (account) {
        try {
          await recordFailedAttempt({ pool, accountId: account.id, maxFailures, cooldownMs });
        } catch { /* swallow — do not mask the 401 */ }
      }
      // Generic message: no indication of which field was wrong or whether account exists.
      throw new AuthError(401, 'INVALID_CREDENTIALS', 'Invalid credentials.');
    }

    // Success: clear failure counter, create session.
    try {
      await clearFailedAttempts({ pool, accountId: account.id });
    } catch { /* swallow */ }

    const now = new Date();
    const expiresAt = new Date(now.getTime() + sessionMaxAge * 1000);
    let token;
    try {
      token = await createSession({ pool, accountId: account.id, expiresAt, now, expectedPasswordHash: account.password_hash });
    } catch {
      throw new AuthError(503, 'AUTH_UNAVAILABLE', 'Authentication service is temporarily unavailable.');
    }

    // Fire-and-forget cleanup.
    deleteExpiredSessions({ pool }).catch(() => {});
    ipThrottle.reset(req);

    return {
      cookie: buildSetCookie(token, sessionMaxAge, appOrigin),
      accountId: account.id,
    };
  }

  // ---------------------------------------------------------------------------
  // logout(req) → { cookie } | throws AuthError
  // ---------------------------------------------------------------------------
  async function logout(req) {
    const csrfErr = checkAuthCsrf(req, appOrigin, true);
    if (csrfErr) throw csrfErr;

    const cookies = parseCookie(req.headers['cookie']);
    const raw = cookies[COOKIE_NAME];
    if (raw && /^[0-9a-f]{64}$/.test(raw)) {
      const tokenBuffer = Buffer.from(raw, 'hex');
      try {
        await invalidateSession({ pool: getPool(), tokenBuffer });
      } catch { /* swallow — logout is idempotent */ }
    }
    return { cookie: buildSetCookie(null, 0, appOrigin, true) };
  }

  // ---------------------------------------------------------------------------
  // getSession(req, { updateLastSeen }) → { authenticated, accountId? }
  // ---------------------------------------------------------------------------
  async function getSession(req, { updateLastSeen = false } = {}) {
    const csrfErr = checkAuthCsrf(req, appOrigin, false);
    if (csrfErr) throw csrfErr;

    const cookies = parseCookie(req.headers['cookie']);
    const raw = cookies[COOKIE_NAME];
    if (!raw || !/^[0-9a-f]{64}$/.test(raw)) return { authenticated: false };

    const tokenBuffer = Buffer.from(raw, 'hex');
    let session;
    try {
      session = await lookupSession({
        pool: getPool(),
        tokenBuffer,
        idleTimeoutMs: idleTimeout * 1000,
        updateLastSeen,
      });
    } catch {
      // DB unavailable: return unauthenticated rather than throwing so the UI
      // can distinguish service-unavailable from signed-out.
      return { authenticated: false, serviceUnavailable: true };
    }
    if (!session) return { authenticated: false };

    // Per-request disabled check (ON DELETE CASCADE does not fire on disabled=TRUE).
    let account;
    try {
      const [rows] = await getPool().execute(
        'SELECT a.id, a.email, a.disabled, p.display_name, p.access_role, p.activated FROM admin_accounts a JOIN admin_account_profiles p ON p.account_id = a.id WHERE a.id = ?',
        [session.accountId],
      );
      account = rows[0] || null;
    } catch {
      return { authenticated: false, serviceUnavailable: true };
    }
    if (!account || Number(account.disabled) || !Number(account.activated) || !['owner','admin'].includes(account.access_role)) return { authenticated: false };

    return { authenticated: true, accountId: session.accountId, email: account.email, user: accountUser(account) };
  }

  // ---------------------------------------------------------------------------
  // authorizeAdmin(req) — content-api.mjs contract
  // Returns: null | { id: string, permissions: string[] }
  // Authentication outages return null (→ 401 UNAUTHENTICATED from content-api).
  // The caller (content-api) wraps exceptions in 503 CONTENT_UNAVAILABLE.
  // ---------------------------------------------------------------------------
  async function authorizeAdmin(req) {
    const cookies = parseCookie(req.headers['cookie']);
    const raw = cookies[COOKIE_NAME];
    if (!raw || !/^[0-9a-f]{64}$/.test(raw)) return null;

    const tokenBuffer = Buffer.from(raw, 'hex');
    let session;
    try {
      session = await lookupSession({
        pool: getPool(),
        tokenBuffer,
        idleTimeoutMs: idleTimeout * 1000,
        updateLastSeen: true,
      });
    } catch {
      // DB unavailable: fail closed → null → 401 from content-api.
      return null;
    }
    if (!session) return null;

    // Per-request disabled check.
    try {
      const [rows] = await getPool().execute(
        'SELECT a.disabled,p.activated,p.access_role FROM admin_accounts a JOIN admin_account_profiles p ON p.account_id = a.id WHERE a.id = ?',
        [session.accountId],
      );
      if (!rows.length || Number(rows[0].disabled) || !Number(rows[0].activated) || !['owner','admin'].includes(rows[0].access_role)) return null;
    } catch {
      return null;
    }

    return {
      id: `account:${session.accountId}`,
      permissions: ADMIN_PERMISSIONS,
    };
  }

  // ---------------------------------------------------------------------------
  // close() — shut down owned pool
  // ---------------------------------------------------------------------------
  async function close() {
    if (_ownedPool) {
      const p = _ownedPool;
      _ownedPool = null;
      await p.end();
    }
  }

  const accounts = createAccountManagement(getPool,{idleTimeoutMs:idleTimeout*1000,maxFailures,cooldownMs});
  async function accountRequest(req,path) {
    const read = path === '/api/auth/accounts' && req.method === 'GET';
    const csrf = checkAuthCsrf(req,appOrigin,!read);if(csrf)throw csrf;
    if (ipThrottle.check(req)) throw new AuthError(429,'RATE_LIMITED','Too many account requests. Try again later.');
    const raw = parseCookie(req.headers.cookie)[COOKIE_NAME];
    if(read)return accounts.list(raw);
    const body=await readLoginBody(req);
    if(!body||Array.isArray(body)||typeof body!=='object')throw new AuthError(400,'INVALID_INPUT','Send a JSON object.');
    const actions={invite:['action','name','email','role','currentPassword'],reset:['action','id','currentPassword'],deactivate:['action','id','currentPassword'],reactivate:['action','id','currentPassword'],role:['action','id','role','currentPassword']};
    const allowed=path.endsWith('/complete-setup')?['token','password']:path.endsWith('/change-password')?['currentPassword','password']:Object.hasOwn(actions,body.action)?actions[body.action]:null;
    if(!allowed||Object.keys(body).some(k=>!allowed.includes(k))||(!path.endsWith('/complete-setup')&&(typeof body.currentPassword!=='string'||body.currentPassword.length>1024)))throw new AuthError(400,'INVALID_INPUT','Provide only the required account fields.');
    try {
      const result=await hashSem.run(()=>path.endsWith('/complete-setup')?accounts.complete(body.token,body.password):path.endsWith('/change-password')?accounts.change(raw,body):accounts.manage(raw,body,appOrigin));
      if(result.reauthFailed)throw new AuthError(401,'REAUTH_FAILED','Your current password is incorrect.');
      if(path.endsWith('/change-password'))result.cookie=buildSetCookie(null,0,appOrigin,true);
      return result;
    } finally {body.password='';body.currentPassword='';body.token='';}
  }
  return { login, logout, getSession, authorizeAdmin, accountRequest, close };
}

// ---------------------------------------------------------------------------
// Config helpers
// ---------------------------------------------------------------------------

function resolveAppOrigin(env) {
  const v = env.APP_ORIGIN;
  if (!v) return '';  // Empty string: CSRF checks will reject all writes (fail-closed).
  try {
    const u = new URL(v);
    const isLocal = ['localhost', '127.0.0.1', '[::1]'].includes(u.hostname);
    if ((u.protocol !== 'https:' && !(u.protocol === 'http:' && isLocal)) ||
        u.username || u.password || u.pathname !== '/' || u.search || u.hash) return '';
    return u.origin;
  } catch {
    return '';
  }
}

function resolveInt(value, defaultVal, min, max, name) {
  if (value === undefined || value === null || value === '') return defaultVal;
  const n = Number(value);
  if (!Number.isInteger(n) || n < min || n > max) {
    throw new Error(`${name} must be an integer between ${min} and ${max}.`);
  }
  return n;
}
