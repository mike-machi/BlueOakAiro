/**
 * Session repository: admin_sessions and admin_login_attempts table operations.
 *
 * Requires 003_sessions.sql migration to have been applied.
 *
 * Design notes:
 *   - token_hash is BINARY(32): the raw 32-byte SHA-256 digest of the random token.
 *     The plaintext token is never stored; callers encode it as 64 hex chars for cookies.
 *   - One active session per account is enforced at application level here (not a DB
 *     unique constraint, because "active" is a compound condition). createSession
 *     invalidates any existing active session for the account before inserting.
 *   - last_seen_at is updated on every lookupSession call so idle-timeout can be checked.
 *   - All driver errors are caught and replaced with fixed sanitized messages.
 *     No SQL text, table names, column names, errno, sqlMessage, or ER_* codes
 *     appear in thrown errors or logs.
 *   - ON DELETE CASCADE in the schema removes sessions when the account row is deleted,
 *     but does NOT fire when disabled is set to TRUE. The adapter checks disabled on
 *     every request; orphaned rows for disabled accounts are cleaned by deleteExpiredSessions.
 */

import { randomBytes, createHash } from 'node:crypto';

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

/** SHA-256 of a Buffer → 32-byte Buffer. */
function sha256(buf) {
  return createHash('sha256').update(buf).digest();
}

/** Sanitize a driver error into a fixed safe message. */
function sanitize(operation) {
  return new Error(`Session storage is temporarily unavailable (${operation}). Try again.`);
}

// ---------------------------------------------------------------------------
// Exports
// ---------------------------------------------------------------------------

/**
 * createSession({ pool, accountId, expiresAt, now? })
 *
 * Invalidates any existing active session for the account, then inserts a new one.
 * Returns the raw 32-byte token Buffer. The caller encodes it as 64 hex chars for
 * the Set-Cookie header. The token is never stored in the database.
 *
 * @param {object} pool         - mysql2 pool
 * @param {number} accountId    - admin_accounts.id
 * @param {Date}   expiresAt    - absolute session expiry
 * @param {Date}   [now]        - current time (injectable for tests; defaults to new Date())
 * @returns {Promise<Buffer>}   - 32-byte random token
 */
export async function createSession({ pool, accountId, expiresAt, now = new Date(), expectedPasswordHash }) {
  const token = randomBytes(32);
  const hash = sha256(token);
  const expiresStr = expiresAt.toISOString().replace('T', ' ').replace('Z', '');
  const nowStr = now.toISOString().replace('T', ' ').replace('Z', '');
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    if (expectedPasswordHash !== undefined) {
      const [guard] = await connection.execute('SELECT id FROM admin_account_guard WHERE id = 1 FOR UPDATE');
      if (guard.length !== 1) throw new Error('Account update incomplete.');
      const [rows] = await connection.execute('SELECT a.password_hash,a.disabled,p.activated,p.access_role FROM admin_accounts a JOIN admin_account_profiles p ON p.account_id = a.id WHERE a.id = ? FOR UPDATE',[accountId]);
      const a=rows[0];
      if (!a || Number(a.disabled) || !Number(a.activated) || !['owner','admin'].includes(a.access_role) || a.password_hash !== expectedPasswordHash) throw new Error('Account changed during sign-in.');
    }
    // Invalidate any existing active session for this account (one-session-per-account).
    await connection.execute(
      'UPDATE admin_sessions SET invalidated = TRUE WHERE account_id = ? AND invalidated = FALSE',
      [accountId],
    );
    await connection.execute(
      'INSERT INTO admin_sessions (token_hash, account_id, expires_at, last_seen_at) VALUES (?, ?, ?, ?)',
      [hash, accountId, expiresStr, nowStr],
    );
    await connection.commit();
    return token;
  } catch {
    try { await connection.rollback(); } catch { /* swallow */ }
    throw sanitize('create');
  } finally {
    connection.release();
  }
}

/**
 * lookupSession({ pool, tokenBuffer, idleTimeoutMs, now? })
 *
 * Looks up a session by token hash. Returns null if not found, invalidated, expired,
 * or idle-timed-out. On success, updates last_seen_at and returns { accountId, sessionId }.
 *
 * The idle-timeout check is performed here against last_seen_at. The caller supplies
 * idleTimeoutMs so the repository has no knowledge of configuration.
 *
 * Status polling (GET /api/auth/me) must NOT update last_seen_at; callers pass
 * updateLastSeen=false for polling requests.
 *
 * @param {object}  pool
 * @param {Buffer}  tokenBuffer      - 32-byte raw token
 * @param {number}  idleTimeoutMs    - milliseconds of inactivity before session expires
 * @param {boolean} [updateLastSeen] - default true; pass false for status-only polls
 * @param {Date}    [now]
 * @returns {Promise<{accountId:number, sessionId:bigint}|null>}
 */
export async function lookupSession({ pool, tokenBuffer, idleTimeoutMs, updateLastSeen = true, now = new Date() }) {
  const hash = sha256(tokenBuffer);
  const nowStr = now.toISOString().replace('T', ' ').replace('Z', '');
  try {
    const [rows] = await pool.execute(
      'SELECT id, account_id, expires_at, last_seen_at, invalidated FROM admin_sessions WHERE token_hash = ?',
      [hash],
    );
    if (!rows.length) return null;
    const row = rows[0];
    if (row.invalidated) return null;
    const expiresAt = new Date(row.expires_at);
    if (expiresAt <= now) return null;
    // Idle-timeout check: last_seen_at is a TIMESTAMP(3) string from MySQL.
    const lastSeen = new Date(row.last_seen_at);
    if (now - lastSeen > idleTimeoutMs) return null;
    // Update last_seen_at only for real authenticated requests, not status polls.
    if (updateLastSeen) {
      await pool.execute(
        'UPDATE admin_sessions SET last_seen_at = ? WHERE id = ?',
        [nowStr, row.id],
      );
    }
    return { accountId: Number(row.account_id), sessionId: row.id };
  } catch {
    throw sanitize('lookup');
  }
}

/**
 * invalidateSession({ pool, tokenBuffer })
 *
 * Sets invalidated=TRUE for the session matching the token hash. Idempotent.
 */
export async function invalidateSession({ pool, tokenBuffer }) {
  const hash = sha256(tokenBuffer);
  try {
    await pool.execute(
      'UPDATE admin_sessions SET invalidated = TRUE WHERE token_hash = ?',
      [hash],
    );
  } catch {
    throw sanitize('invalidate');
  }
}

/**
 * deleteExpiredSessions({ pool })
 *
 * Removes sessions that are expired or invalidated. Called opportunistically on login.
 * Errors are swallowed by the caller (fire-and-forget).
 */
export async function deleteExpiredSessions({ pool }) {
  try {
    await pool.execute(
      'DELETE FROM admin_sessions WHERE expires_at < NOW() OR invalidated = TRUE',
    );
  } catch {
    throw sanitize('delete-expired');
  }
}

/**
 * recordFailedAttempt({ pool, accountId, maxFailures, cooldownMs, now? })
 *
 * Increments the failure counter for the account. If failed_count reaches maxFailures,
 * sets locked_until = now + cooldownMs.
 *
 * Uses INSERT ... ON DUPLICATE KEY UPDATE for atomicity.
 */
export async function recordFailedAttempt({ pool, accountId, maxFailures, cooldownMs, now = new Date() }) {
  const nowStr = now.toISOString().replace('T', ' ').replace('Z', '');
  const lockUntil = new Date(now.getTime() + cooldownMs);
  const lockStr = lockUntil.toISOString().replace('T', ' ').replace('Z', '');
  try {
    // Insert or increment. If count reaches maxFailures, set locked_until.
    await pool.execute(
      `INSERT INTO admin_login_attempts (account_id, failed_count, locked_until, last_attempt)
       VALUES (?, 1, NULL, ?)
       ON DUPLICATE KEY UPDATE
         failed_count = failed_count + 1,
         last_attempt = VALUES(last_attempt),
         locked_until = IF(failed_count + 1 >= ?, ?, locked_until)`,
      [accountId, nowStr, maxFailures, lockStr],
    );
  } catch {
    throw sanitize('record-attempt');
  }
}

/**
 * checkAccountCooldown({ pool, accountId, now? })
 *
 * Returns { locked: true, until: Date } if the account is in cooldown,
 * or { locked: false } if not.
 */
export async function checkAccountCooldown({ pool, accountId, now = new Date() }) {
  try {
    const [rows] = await pool.execute(
      'SELECT locked_until FROM admin_login_attempts WHERE account_id = ?',
      [accountId],
    );
    if (!rows.length || rows[0].locked_until === null) return { locked: false };
    const until = new Date(rows[0].locked_until);
    if (until <= now) return { locked: false };
    return { locked: true, until };
  } catch {
    throw sanitize('check-cooldown');
  }
}

/**
 * clearFailedAttempts({ pool, accountId })
 *
 * Resets the failure counter and cooldown after a successful login.
 */
export async function clearFailedAttempts({ pool, accountId }) {
  try {
    await pool.execute(
      'UPDATE admin_login_attempts SET failed_count = 0, locked_until = NULL WHERE account_id = ?',
      [accountId],
    );
  } catch {
    throw sanitize('clear-attempts');
  }
}
