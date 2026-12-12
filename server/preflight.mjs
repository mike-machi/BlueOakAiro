/**
 * Read-only startup preflight diagnostic.
 *
 * runPreflight({ env, poolFactory, logger })
 *
 * Activated only when MYSQL_PREFLIGHT_ON_START=true.
 * Refused when MYSQL_MIGRATE_ON_START=true or TEMP_ADMIN_SETUP_ON_START=true.
 *
 * Executes only:
 *   SELECT VERSION() AS database_version
 *   SELECT name, applied_at FROM schema_migrations LIMIT 20
 *   SELECT 1 FROM <table> LIMIT 1   (presence check for four auth tables)
 *
 * Logs only non-secret results with a [preflight] prefix.
 * Never logs credentials, connection details, account records, hashes, or tokens.
 * Raw database errors are caught and replaced with a fixed sanitized message.
 * Always closes its own pool in a finally block.
 * Never calls migrate(), creates tables, provisions accounts, or adds HTTP endpoints.
 */

import { createMysqlPool } from './mysql/connection.mjs';

/** Tables whose presence is checked (read-only SELECT 1 … LIMIT 1). */
const PRESENCE_TABLES = [
  'schema_migrations',
  'admin_accounts',
  'admin_sessions',
  'admin_login_attempts',
];

/**
 * @param {object}   [opts]
 * @param {object}   [opts.env]          - Environment variables (default: process.env)
 * @param {Function} [opts.poolFactory]  - fn(env) -> pool (default: createMysqlPool)
 * @param {object}   [opts.logger]       - Logger with .info/.warn/.error (default: console)
 */
export async function runPreflight({
  env = process.env,
  poolFactory = createMysqlPool,
  logger = console,
} = {}) {
  // -------------------------------------------------------------------------
  // Guard: refuse if any write-capable startup flag is active.
  // -------------------------------------------------------------------------
  if (env.MYSQL_MIGRATE_ON_START === 'true') {
    throw new Error(
      'MYSQL_PREFLIGHT_ON_START cannot be used together with MYSQL_MIGRATE_ON_START=true.',
    );
  }
  if (env.TEMP_ADMIN_SETUP_ON_START === 'true') {
    throw new Error(
      'MYSQL_PREFLIGHT_ON_START cannot be used together with TEMP_ADMIN_SETUP_ON_START=true.',
    );
  }

  logger.info('[preflight] Starting read-only database preflight.');

  let pool = null;
  try {
    try {
      pool = poolFactory(env);
    } catch {
      // poolFactory throws when DB_* vars are absent; replace with fixed message.
      throw new Error('Database connection setup failed. Check server logs for details.');
    }

    // -----------------------------------------------------------------------
    // 1. Database engine / version
    // -----------------------------------------------------------------------
    try {
      const [[row]] = await pool.execute('SELECT VERSION() AS database_version');
      logger.info('[preflight] database_version: ' + row.database_version);
    } catch {
      logger.error('[preflight] Could not read database version.');
      throw new Error('Preflight version query failed. Check server logs for details.');
    }

    // -----------------------------------------------------------------------
    // 2. Table presence checks
    // -----------------------------------------------------------------------
    for (const table of PRESENCE_TABLES) {
      try {
        // Only trusted, hard-coded table names enter this query — never user input.
        await pool.execute('SELECT 1 FROM `' + table + '` LIMIT 1');
        logger.info('[preflight] table present: ' + table);
      } catch (err) {
        if (err.code === 'ER_NO_SUCH_TABLE') {
          logger.info('[preflight] table absent: ' + table);
        } else {
          // Any other error (permissions, connection) — sanitized message only.
          logger.error('[preflight] table check failed: ' + table);
          throw new Error('Preflight table check failed. Check server logs for details.');
        }
      }
    }

    // -----------------------------------------------------------------------
    // 3. Migration ledger — only if schema_migrations is present
    // -----------------------------------------------------------------------
    try {
      const [rows] = await pool.execute(
        'SELECT name, applied_at FROM schema_migrations ORDER BY applied_at ASC LIMIT 20',
      );
      if (rows.length === 0) {
        logger.info('[preflight] schema_migrations: table exists, no rows recorded');
      } else {
        for (const r of rows) {
          logger.info('[preflight] migration recorded: ' + r.name + ' applied_at=' + r.applied_at);
        }
      }
    } catch (err) {
      if (err.code === 'ER_NO_SUCH_TABLE') {
        // Already logged as absent above; skip silently.
      } else {
        logger.error('[preflight] Could not read migration ledger.');
        throw new Error('Preflight migration ledger query failed. Check server logs for details.');
      }
    }

    logger.info('[preflight] Preflight complete.');

  } finally {
    if (pool !== null) {
      await pool.end().catch(() => {});
    }
  }
}
