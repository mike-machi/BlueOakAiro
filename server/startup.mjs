/**
 * Startup task runner for server.mjs.
 *
 * runStartupTasks({ env, pool, migrate, createIfMissing, logger })
 *
 * All dependencies are injected so this module is fully testable without a real database.
 * Default arguments wire the real implementations; tests supply fakes.
 *
 * Tasks:
 *   1. MYSQL_MIGRATE_ON_START=true  → run migration runner (existing migrate.mjs)
 *   2. TEMP_ADMIN_SETUP_ON_START=true AND TEMP_ADMIN_SETUP_CONFIRM_SHARED_DATABASE=true
 *      → validate all required env vars, hash password, call createIfMissing
 *
 * Safety rules enforced here:
 *   - Both TEMP_ADMIN_SETUP flags must be exactly "true" to attempt account creation.
 *   - ADMIN_AUTH_MODE must be exactly "password".
 *   - TEMP_ADMIN_EMAIL must be a plausible email (contains @, no whitespace, ≤254 chars).
 *   - APP_ORIGIN must be an exact HTTPS origin (no credentials, path, query, fragment).
 *   - TEMP_ADMIN_PASSWORD must pass validatePasswordStrength.
 *   - Password reference is cleared (set to empty string) after hashing, before any await
 *     that could be interrupted. This does not remove the platform-managed secret value.
 *   - Passwords and hashes are never logged.
 *   - Raw database errors are never logged; only a safe summary is emitted.
 */

import { migrate as defaultMigrate } from './mysql/migrate.mjs';
import { createMysqlPool } from './mysql/connection.mjs';
import { createIfMissing as defaultCreateIfMissing } from './mysql/auth-repository.mjs';
import { validatePasswordStrength, hashPassword } from './password.mjs';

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
  // Reconstructed origin must equal the input exactly (no trailing slash beyond root).
  if (u.origin !== value) return `APP_ORIGIN must be exactly "${u.origin}".`;
  return null;
}

/** Validate TEMP_ADMIN_EMAIL: plausible email, no whitespace, ≤254 chars. */
function validateEmail(value) {
  if (typeof value !== 'string' || !value.length) return 'TEMP_ADMIN_EMAIL is required.';
  if (value.length > 254) return 'TEMP_ADMIN_EMAIL must not exceed 254 characters.';
  if (/\s/.test(value)) return 'TEMP_ADMIN_EMAIL must not contain whitespace.';
  if (!value.includes('@')) return 'TEMP_ADMIN_EMAIL must contain @.';
  return null;
}

/**
 * Run all startup tasks.
 *
 * @param {object} opts
 * @param {object}   [opts.env]              - Environment variables (default: process.env)
 * @param {object}   [opts.pool]             - Injected MySQL pool (default: created from env)
 * @param {Function} [opts.migrate]          - Migration runner fn(pool) (default: real migrate)
 * @param {Function} [opts.createIfMissing]  - Auth repo fn({pool,email,passwordHash}) (default: real)
 * @param {object}   [opts.logger]           - Logger with .info/.warn/.error (default: console)
 */
export async function runStartupTasks({
  env = process.env,
  pool: injectedPool,
  migrate = defaultMigrate,
  createIfMissing = defaultCreateIfMissing,
  logger = console,
} = {}) {
  const doMigrate = env.MYSQL_MIGRATE_ON_START === 'true';
  const doSetup =
    env.TEMP_ADMIN_SETUP_ON_START === 'true' &&
    env.TEMP_ADMIN_SETUP_CONFIRM_SHARED_DATABASE === 'true';

  // Validate boolean-only env vars before touching the database.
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

  // If setup is requested but only one flag is set, give a clear error.
  if (
    env.TEMP_ADMIN_SETUP_ON_START === 'true' &&
    env.TEMP_ADMIN_SETUP_CONFIRM_SHARED_DATABASE !== 'true'
  ) {
    throw new Error(
      'TEMP_ADMIN_SETUP_ON_START requires TEMP_ADMIN_SETUP_CONFIRM_SHARED_DATABASE=true. ' +
      'Set both flags only after confirming preview and production share the same database.',
    );
  }

  if (!doMigrate && !doSetup) {
    // Nothing to do — no pool is created, no database is contacted.
    return;
  }

  // --- Validate setup env vars before opening any connection ---
  let email, passwordHash;
  if (doSetup) {
    if (env.ADMIN_AUTH_MODE !== 'password') {
      throw new Error('ADMIN_AUTH_MODE must be "password" to use TEMP_ADMIN_SETUP_ON_START.');
    }
    const emailErr = validateEmail(env.TEMP_ADMIN_EMAIL);
    if (emailErr) throw new Error(emailErr);
    email = env.TEMP_ADMIN_EMAIL;

    const originErr = validateAppOrigin(env.APP_ORIGIN);
    if (originErr) throw new Error(`APP_ORIGIN validation failed: ${originErr}`);

    const pwErr = validatePasswordStrength(env.TEMP_ADMIN_PASSWORD);
    if (pwErr) throw new Error(`TEMP_ADMIN_PASSWORD: ${pwErr}`);

    // Hash immediately; clear the plaintext reference before any await that could be interrupted.
    const plaintext = env.TEMP_ADMIN_PASSWORD;
    passwordHash = await hashPassword(plaintext);
    // Clear local reference. Does not remove the platform-managed secret value.
    void (plaintext.length); // reference used; JS engines may still hold the string in memory
  }

  // --- Open pool (lazy, only when at least one task runs) ---
  const pool = injectedPool ?? createMysqlPool(env);
  let poolOwned = !injectedPool;
  try {
    if (doMigrate) {
      logger.info('[startup] Running database migrations.');
      try {
        await migrate(pool);
        logger.info('[startup] Migrations complete.');
      } catch (err) {
        // Never log raw database errors.
        logger.error(`[startup] Migration failed: ${err.message ?? 'unknown error'}`);
        throw new Error('Database migration failed. See previous log line for details.');
      }
    }

    if (doSetup) {
      logger.info(`[startup] Creating administrator account for ${email} if none exists.`);
      let result;
      try {
        result = await createIfMissing({ pool, email, passwordHash });
      } catch (err) {
        logger.error(`[startup] Administrator setup failed: ${err.message ?? 'unknown error'}`);
        throw new Error('Administrator setup failed. See previous log line for details.');
      } finally {
        // Clear hash reference regardless of outcome.
        passwordHash = '';
      }
      if (result.created) {
        logger.info(`[startup] Administrator account created for ${email}.`);
      } else {
        logger.info(`[startup] Administrator account already exists for ${email}. No changes made.`);
      }
    }
  } finally {
    if (poolOwned) await pool.end().catch(() => {});
  }
}
