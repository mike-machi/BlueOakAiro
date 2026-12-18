/**
 * Startup task runner for server.mjs.
 *
 * runStartupTasks({ env, pool, poolFactory, hashFn, migrate, createIfMissing, logger })
 *
 * All dependencies are injected so this module is fully testable without a real database.
 * Default arguments wire the real implementations; tests supply fakes.
 *
 * Tasks:
 *   1. MYSQL_MIGRATE_ON_START=true  -> run migration runner (existing migrate.mjs)
 *   2. TEMP_ADMIN_SETUP_ON_START=true AND TEMP_ADMIN_SETUP_CONFIRM_SHARED_DATABASE=true
 *      -> validate all required env vars, hash password, call createIfMissing
 *
 * Safety rules enforced here:
 *   - Both TEMP_ADMIN_SETUP flags must be exactly "true" to attempt account creation.
 *   - ADMIN_AUTH_MODE must be exactly "password".
 *   - TEMP_ADMIN_EMAIL must be a plausible email (contains @, no whitespace, <=254 chars).
 *   - APP_ORIGIN must be an exact HTTPS origin (no credentials, path, query, fragment).
 *   - TEMP_ADMIN_PASSWORD must pass validatePasswordStrength.
 *   - Passwords and hashes are never logged or included in thrown error messages.
 *   - All log messages use fixed strings; no SQL, driver diagnostics, credentials,
 *     hashes, or account identifiers are ever passed to the logger.
 *   - Unexpected errors from hashFn, poolFactory, migrate, and createIfMissing are
 *     replaced with fixed sanitized messages. The original error is never logged,
 *     attached as a cause, or re-thrown.
 *   - Controlled validation messages (flag format, single-flag partial enable,
 *     ADMIN_AUTH_MODE, email, APP_ORIGIN, password strength) are preserved verbatim
 *     because they contain no sensitive runtime values.
 *   - Pool construction is deferred behind poolFactory so disabled-default tests
 *     can prove no pool is ever created when both flags are absent.
 *   - hashFn is injectable so tests can verify cleanup on hashing failure without
 *     depending on the real scrypt implementation.
 *
 * Cleanup guarantees (outer finally, runs on every exit path):
 *   - passwordHash local is set to '' before the finally block exits.
 *   - TEMP_ADMIN_PASSWORD is deleted from the supplied env object (best-effort).
 *     This removes the value from this process's copy of the env object only.
 *     It does not remove the value from the platform secret store, from any other
 *     process, or from memory that has already been garbage-collected or copied.
 *     JavaScript strings are immutable; setting a variable to '' replaces the
 *     reference but does not overwrite the original string's memory. No claim of
 *     secure erasure is made.
 *     If the supplied env object is frozen or sealed (common in tests that pass
 *     Object.freeze({})), the delete will throw a TypeError in strict mode. The
 *     finally block catches and silently ignores that error so the primary outcome
 *     (the task result or the thrown validation/task error) is not masked.
 *   - Only a successfully constructed, internally owned pool is closed. A pool
 *     supplied via the injected `pool` parameter is never closed by this function.
 *     If poolFactory throws, no pool handle exists and no close is attempted.
 */

import { migrate as defaultMigrate } from './mysql/migrate.mjs';
import { createMysqlPool } from './mysql/connection.mjs';
import { createIfMissing as defaultCreateIfMissing } from './mysql/auth-repository.mjs';
import { validatePasswordStrength, hashPassword } from './password.mjs';
import { runPreflight } from './preflight.mjs';
import { runOperatorRecovery } from './operator-recovery.mjs';

// ---------------------------------------------------------------------------
// Internal validators
// ---------------------------------------------------------------------------

/** Validate APP_ORIGIN: must be exact HTTPS origin, no credentials/path/query/fragment. */
function validateAppOrigin(value) {
  if (typeof value !== 'string' || !value.length) return 'APP_ORIGIN is required.';
  let u;
  try { u = new URL(value); } catch { return 'APP_ORIGIN must be a valid URL.'; }
  if (u.protocol !== 'https:') return 'APP_ORIGIN must use https:.';
  if (u.username || u.password) return 'APP_ORIGIN must not contain credentials.';
  if (u.pathname !== '/') return 'APP_ORIGIN must not contain a path.';
  if (u.search) return 'APP_ORIGIN must not contain a query string.';
  if (u.hash) return 'APP_ORIGIN must not contain a fragment.';
  if (u.origin !== value) return 'APP_ORIGIN must be exactly "' + u.origin + '".';
  return null;
}

/** Validate TEMP_ADMIN_EMAIL: plausible email, no whitespace, <=254 chars. */
function validateEmail(value) {
  if (typeof value !== 'string' || !value.length) return 'TEMP_ADMIN_EMAIL is required.';
  if (value.length > 254) return 'TEMP_ADMIN_EMAIL must not exceed 254 characters.';
  if (/\s/.test(value)) return 'TEMP_ADMIN_EMAIL must not contain whitespace.';
  if (!value.includes('@')) return 'TEMP_ADMIN_EMAIL must contain @.';
  return null;
}

// ---------------------------------------------------------------------------
// Main export
// ---------------------------------------------------------------------------

/**
 * Run all startup tasks.
 *
 * @param {object}   [opts]
 * @param {object}   [opts.env]              - Environment variables (default: process.env)
 * @param {object}   [opts.pool]             - Injected MySQL pool (skips poolFactory; never closed by this fn)
 * @param {Function} [opts.poolFactory]      - fn(env) -> pool (default: createMysqlPool)
 * @param {Function} [opts.hashFn]           - fn(plaintext) -> Promise<string> (default: hashPassword)
 * @param {Function} [opts.migrate]          - Migration runner fn(pool) (default: real migrate)
 * @param {Function} [opts.createIfMissing]  - Auth repo fn({pool,email,passwordHash})
 * @param {object}   [opts.logger]           - Logger with .info/.warn/.error (default: console)
 */
export async function runStartupTasks({
  env = process.env,
  pool: injectedPool,
  poolFactory = createMysqlPool,
  hashFn = hashPassword,
  migrate = defaultMigrate,
  createIfMissing = defaultCreateIfMissing,
  logger = console,
} = {}) {
  // Mutable locals cleared in the outer finally on every exit path.
  let passwordHash = '';
  let ownedPool = null; // set only when we successfully construct a pool ourselves

  try {
    // -----------------------------------------------------------------------
    // Flag validation — controlled messages, no sensitive runtime values.
    // These throw before any hashing or DB work.
    // -----------------------------------------------------------------------

    if (
      env.MYSQL_MIGRATE_ON_START !== undefined &&
      !['true', 'false'].includes(env.MYSQL_MIGRATE_ON_START)
    ) {
      throw new Error('MYSQL_MIGRATE_ON_START must be "true" or "false".');
    }
    if (
      env.TEMP_ADMIN_SETUP_ON_START !== undefined &&
      !['true', 'false'].includes(env.TEMP_ADMIN_SETUP_ON_START)
    ) {
      throw new Error('TEMP_ADMIN_SETUP_ON_START must be "true" or "false".');
    }
    if (
      env.TEMP_ADMIN_SETUP_CONFIRM_SHARED_DATABASE !== undefined &&
      !['true', 'false'].includes(env.TEMP_ADMIN_SETUP_CONFIRM_SHARED_DATABASE)
    ) {
      throw new Error('TEMP_ADMIN_SETUP_CONFIRM_SHARED_DATABASE must be "true" or "false".');
    }

    if (
      env.MYSQL_PREFLIGHT_ON_START !== undefined &&
      !['true', 'false'].includes(env.MYSQL_PREFLIGHT_ON_START)
    ) {
      throw new Error('MYSQL_PREFLIGHT_ON_START must be "true" or "false".');
    }

    // Single-flag partial enable is a configuration error.
    if (
      env.TEMP_ADMIN_SETUP_ON_START === 'true' &&
      env.TEMP_ADMIN_SETUP_CONFIRM_SHARED_DATABASE !== 'true'
    ) {
      throw new Error(
        'TEMP_ADMIN_SETUP_ON_START requires TEMP_ADMIN_SETUP_CONFIRM_SHARED_DATABASE=true. ' +
        'Set both flags only after confirming preview and production share the same database.',
      );
    }

    const doMigrate = env.MYSQL_MIGRATE_ON_START === 'true';
    const doSetup =
      env.TEMP_ADMIN_SETUP_ON_START === 'true' &&
      env.TEMP_ADMIN_SETUP_CONFIRM_SHARED_DATABASE === 'true';
    const doPreflight = env.MYSQL_PREFLIGHT_ON_START === 'true';

    // Recovery has its own strictly gated, serialized transaction. It must never
    // share a startup with migration, bootstrap or diagnostic preflight.
    const recovery = await runOperatorRecovery({env, pool: injectedPool, poolFactory, hashFn, logger});
    if (recovery.status !== 'disabled') return;

    // Preflight runs before the fast-exit gate so it can operate even when
    // neither write flag is set. It owns its own pool and closes it internally.
    if (doPreflight) {
      await runPreflight({ env, poolFactory, logger });
    }

    // Fast exit — no pool is created, no database is contacted.
    // The outer finally still runs and cleans up (no-op when nothing was set).
    if (!doMigrate && !doSetup) return;

    // -----------------------------------------------------------------------
    // Setup env var validation — controlled messages, no sensitive values.
    // Runs before hashing or pool construction.
    // -----------------------------------------------------------------------

    let email;
    if (doSetup) {
      if (env.ADMIN_AUTH_MODE !== 'password') {
        throw new Error('ADMIN_AUTH_MODE must be "password" to use TEMP_ADMIN_SETUP_ON_START.');
      }
      const emailErr = validateEmail(env.TEMP_ADMIN_EMAIL);
      if (emailErr) throw new Error(emailErr);
      email = env.TEMP_ADMIN_EMAIL;

      const originErr = validateAppOrigin(env.APP_ORIGIN);
      if (originErr) throw new Error('APP_ORIGIN validation failed: ' + originErr);

      const pwErr = validatePasswordStrength(env.TEMP_ADMIN_PASSWORD);
      if (pwErr) throw new Error('TEMP_ADMIN_PASSWORD: ' + pwErr);

      // Hash immediately. Any error from hashFn is unexpected (crypto failure);
      // replace with a fixed sanitized message — never log or attach the original.
      try {
        passwordHash = await hashFn(env.TEMP_ADMIN_PASSWORD);
      } catch {
        throw new Error('Password hashing failed. Check server logs for details.');
      }
      // TEMP_ADMIN_PASSWORD is deleted from the env object in the outer finally.
    }

    // -----------------------------------------------------------------------
    // Pool construction — deferred so tests can prove it is never called when
    // both flags are absent. Any error from poolFactory is unexpected; replace
    // with a fixed sanitized message.
    // -----------------------------------------------------------------------

    let pool;
    if (injectedPool !== undefined) {
      pool = injectedPool;
      // injectedPool is never closed by this function.
    } else {
      try {
        pool = poolFactory(env);
        ownedPool = pool; // record ownership only on success
      } catch {
        throw new Error('Database connection setup failed. Check server logs for details.');
      }
    }

    // -----------------------------------------------------------------------
    // Tasks
    // -----------------------------------------------------------------------

    if (doMigrate) {
      logger.info('[startup] Running database migrations.');
      try {
        await migrate(pool);
        logger.info('[startup] Migrations complete.');
      } catch {
        // Fixed message — no SQL, driver text, or connection details.
        logger.error('[startup] Migration failed.');
        throw new Error('Database migration failed. Check server logs for details.');
      }
    }

    if (doSetup) {
      logger.info('[startup] Creating administrator account if none exists.');
      let result;
      try {
        result = await createIfMissing({ pool, email, passwordHash });
      } catch (err) {
        // Controlled message from createIfMissing (e.g. "An administrator account
        // already exists") is safe to surface. Any other error is unexpected and
        // gets a fixed sanitized message. Neither path logs or attaches the original.
        const isControlled = typeof err?.message === 'string' &&
          err.message.startsWith('An administrator account already exists');
        logger.error('[startup] Administrator account setup failed.');
        if (isControlled) {
          throw new Error('Administrator setup failed. Check server logs for details.');
        }
        throw new Error('Administrator setup failed. Check server logs for details.');
      }
      if (result.created) {
        logger.info('[startup] Administrator account created.');
      } else {
        logger.info('[startup] Administrator account already exists. No changes made.');
      }
    }

  } finally {
    // -----------------------------------------------------------------------
    // Cleanup — runs on every exit: normal return, validation throw, task throw.
    // -----------------------------------------------------------------------

    // Clear the hash reference. This replaces the local binding; it does not
    // overwrite the string's memory (JavaScript strings are immutable).
    passwordHash = '';

    // Best-effort delete of TEMP_ADMIN_PASSWORD from the supplied env object.
    // Removes it from this process's copy only — not from the platform secret
    // store or any other process. Silently ignored if env is frozen/sealed.
    try { delete env.TEMP_ADMIN_PASSWORD; } catch { /* env may be frozen in tests */ }
    try { delete env.OPERATOR_RECOVERY_PASSWORD; } catch { /* best-effort process cleanup only */ }

    // Close only a successfully constructed, internally owned pool.
    // A pool supplied via injectedPool is never closed here.
    // If poolFactory threw, ownedPool is null and nothing is closed.
    if (ownedPool !== null) {
      await ownedPool.end().catch(() => {});
    }
  }
}
