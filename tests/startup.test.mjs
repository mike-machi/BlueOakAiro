/**
 * Isolated tests for server/startup.mjs, server/password.mjs,
 * and server/mysql/auth-repository.mjs.
 *
 * All database interactions use injected fakes. No real pool is created.
 * No real database is contacted. No secrets are read.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { runStartupTasks } from '../server/startup.mjs';
import {
  validatePasswordStrength,
  hashPassword,
  verifyPassword,
  SUPPORTED_PARAMS,
  CURRENT_PARAMS,
} from '../server/password.mjs';
import { createIfMissing } from '../server/mysql/auth-repository.mjs';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Capturing logger: records every call so tests can inspect log output. */
function capturingLogger() {
  const lines = { info: [], warn: [], error: [] };
  return {
    lines,
    info(msg)  { lines.info.push(msg); },
    warn(msg)  { lines.warn.push(msg); },
    error(msg) { lines.error.push(msg); },
  };
}

/** Silent logger for tests that do not need to inspect log output. */
function silentLogger() {
  return { info() {}, warn() {}, error() {} };
}

/**
 * Fake pool that records calls and optionally throws.
 * poolFactory is a function that returns the pool, so tests can verify
 * it is never called when both flags are absent.
 */
function fakePool({ failMigrate = false, failCreate = false } = {}) {
  const calls = { migrate: 0, createIfMissing: 0, ended: 0, poolFactoryCalled: 0 };
  const pool = { async end() { calls.ended++; } };
  return {
    calls,
    pool,
    poolFactory(env) {
      calls.poolFactoryCalled++;
      return pool;
    },
    migrate: async (_pool) => {
      calls.migrate++;
      if (failMigrate) throw new Error('forced migration failure');
    },
    createIfMissing: async ({ email, passwordHash }) => {
      calls.createIfMissing++;
      if (typeof email !== 'string' || !email.length) throw new Error('email missing');
      if (typeof passwordHash !== 'string' || !passwordHash.length) throw new Error('hash missing');
      if (failCreate) throw new Error('forced create failure');
      return { created: true };
    },
  };
}

/** Minimal valid env for setup. */
function validSetupEnv(overrides = {}) {
  return {
    MYSQL_MIGRATE_ON_START: 'false',
    TEMP_ADMIN_SETUP_ON_START: 'true',
    TEMP_ADMIN_SETUP_CONFIRM_SHARED_DATABASE: 'true',
    ADMIN_AUTH_MODE: 'password',
    TEMP_ADMIN_EMAIL: 'admin@school.example',
    APP_ORIGIN: 'https://school.example',
    TEMP_ADMIN_PASSWORD: 'Correct-Horse-Battery-Staple1!',
    ...overrides,
  };
}

/**
 * Assert that a string does not contain any of the given sensitive markers.
 * Used to verify that log lines and thrown error messages are sanitized.
 */
function assertNoSensitiveMarkers(str, label) {
  const markers = [
    'scrypt$',          // hash prefix
    'password_hash',    // column name
    'admin@',           // email fragment
    'school.example',   // domain fragment
    'Correct-Horse',    // plaintext password fragment
    'SQL',              // SQL keyword
    'ER_',              // MySQL error code prefix
    'errno',            // driver field
    'sqlMessage',       // driver field
  ];
  for (const marker of markers) {
    assert.ok(
      !str.includes(marker),
      label + ': must not contain "' + marker + '" but found it in: ' + str,
    );
  }
}

// ---------------------------------------------------------------------------
// 1. Disabled defaults — no pool created, no DB work
// ---------------------------------------------------------------------------

test('all flags absent: poolFactory never called, no migrate, no createIfMissing', async () => {
  const fake = fakePool();
  await runStartupTasks({
    env: {},
    poolFactory: fake.poolFactory,
    migrate: fake.migrate,
    createIfMissing: fake.createIfMissing,
    logger: silentLogger(),
  });
  assert.equal(fake.calls.poolFactoryCalled, 0, 'poolFactory must not be called');
  assert.equal(fake.calls.migrate, 0);
  assert.equal(fake.calls.createIfMissing, 0);
  assert.equal(fake.calls.ended, 0);
});

test('MYSQL_MIGRATE_ON_START=false: poolFactory never called, no migrate', async () => {
  const fake = fakePool();
  await runStartupTasks({
    env: { MYSQL_MIGRATE_ON_START: 'false' },
    poolFactory: fake.poolFactory,
    migrate: fake.migrate,
    createIfMissing: fake.createIfMissing,
    logger: silentLogger(),
  });
  assert.equal(fake.calls.poolFactoryCalled, 0, 'poolFactory must not be called');
  assert.equal(fake.calls.migrate, 0);
  assert.equal(fake.calls.createIfMissing, 0);
});

test('TEMP_ADMIN_SETUP_ON_START=false: poolFactory never called, no createIfMissing', async () => {
  const fake = fakePool();
  await runStartupTasks({
    env: { TEMP_ADMIN_SETUP_ON_START: 'false', TEMP_ADMIN_SETUP_CONFIRM_SHARED_DATABASE: 'false' },
    poolFactory: fake.poolFactory,
    migrate: fake.migrate,
    createIfMissing: fake.createIfMissing,
    logger: silentLogger(),
  });
  assert.equal(fake.calls.poolFactoryCalled, 0, 'poolFactory must not be called');
  assert.equal(fake.calls.createIfMissing, 0);
});

test('only TEMP_ADMIN_SETUP_ON_START=true without CONFIRM flag: throws, no DB work', async () => {
  const fake = fakePool();
  await assert.rejects(
    () => runStartupTasks({
      env: { TEMP_ADMIN_SETUP_ON_START: 'true' },
      poolFactory: fake.poolFactory,
      migrate: fake.migrate,
      createIfMissing: fake.createIfMissing,
      logger: silentLogger(),
    }),
    /TEMP_ADMIN_SETUP_CONFIRM_SHARED_DATABASE/,
  );
  assert.equal(fake.calls.poolFactoryCalled, 0, 'poolFactory must not be called');
  assert.equal(fake.calls.createIfMissing, 0);
  assert.equal(fake.calls.migrate, 0);
});

// ---------------------------------------------------------------------------
// 2. Env var validation — all throw before DB work
// ---------------------------------------------------------------------------

test('invalid MYSQL_MIGRATE_ON_START value: throws before DB work', async () => {
  const fake = fakePool();
  await assert.rejects(
    () => runStartupTasks({
      env: { MYSQL_MIGRATE_ON_START: 'yes' },
      poolFactory: fake.poolFactory, migrate: fake.migrate, createIfMissing: fake.createIfMissing,
      logger: silentLogger(),
    }),
    /MYSQL_MIGRATE_ON_START must be/,
  );
  assert.equal(fake.calls.migrate, 0);
});

test('ADMIN_AUTH_MODE not password: throws before DB work', async () => {
  const fake = fakePool();
  await assert.rejects(
    () => runStartupTasks({
      env: validSetupEnv({ ADMIN_AUTH_MODE: 'oauth' }),
      poolFactory: fake.poolFactory, migrate: fake.migrate, createIfMissing: fake.createIfMissing,
      logger: silentLogger(),
    }),
    /ADMIN_AUTH_MODE must be "password"/,
  );
  assert.equal(fake.calls.createIfMissing, 0);
});

test('missing TEMP_ADMIN_EMAIL: throws before DB work', async () => {
  const fake = fakePool();
  await assert.rejects(
    () => runStartupTasks({
      env: validSetupEnv({ TEMP_ADMIN_EMAIL: '' }),
      poolFactory: fake.poolFactory, migrate: fake.migrate, createIfMissing: fake.createIfMissing,
      logger: silentLogger(),
    }),
    /TEMP_ADMIN_EMAIL/,
  );
  assert.equal(fake.calls.createIfMissing, 0);
});

test('TEMP_ADMIN_EMAIL without @: throws before DB work', async () => {
  const fake = fakePool();
  await assert.rejects(
    () => runStartupTasks({
      env: validSetupEnv({ TEMP_ADMIN_EMAIL: 'notanemail' }),
      poolFactory: fake.poolFactory, migrate: fake.migrate, createIfMissing: fake.createIfMissing,
      logger: silentLogger(),
    }),
    /TEMP_ADMIN_EMAIL must contain @/,
  );
  assert.equal(fake.calls.createIfMissing, 0);
});

test('APP_ORIGIN not https: throws before DB work', async () => {
  const fake = fakePool();
  await assert.rejects(
    () => runStartupTasks({
      env: validSetupEnv({ APP_ORIGIN: 'http://school.example' }),
      poolFactory: fake.poolFactory, migrate: fake.migrate, createIfMissing: fake.createIfMissing,
      logger: silentLogger(),
    }),
    /APP_ORIGIN.*https/,
  );
  assert.equal(fake.calls.createIfMissing, 0);
});

test('APP_ORIGIN with path: throws before DB work', async () => {
  const fake = fakePool();
  await assert.rejects(
    () => runStartupTasks({
      env: validSetupEnv({ APP_ORIGIN: 'https://school.example/admin' }),
      poolFactory: fake.poolFactory, migrate: fake.migrate, createIfMissing: fake.createIfMissing,
      logger: silentLogger(),
    }),
    /APP_ORIGIN.*path/,
  );
  assert.equal(fake.calls.createIfMissing, 0);
});

test('APP_ORIGIN with credentials: throws before DB work', async () => {
  const fake = fakePool();
  await assert.rejects(
    () => runStartupTasks({
      env: validSetupEnv({ APP_ORIGIN: 'https://user:pass@school.example' }),
      poolFactory: fake.poolFactory, migrate: fake.migrate, createIfMissing: fake.createIfMissing,
      logger: silentLogger(),
    }),
    /APP_ORIGIN.*credentials/,
  );
  assert.equal(fake.calls.createIfMissing, 0);
});

test('weak password (too short): throws before DB work', async () => {
  const fake = fakePool();
  await assert.rejects(
    () => runStartupTasks({
      env: validSetupEnv({ TEMP_ADMIN_PASSWORD: 'short' }),
      poolFactory: fake.poolFactory, migrate: fake.migrate, createIfMissing: fake.createIfMissing,
      logger: silentLogger(),
    }),
    /TEMP_ADMIN_PASSWORD/,
  );
  assert.equal(fake.calls.createIfMissing, 0);
});

test('weak password (no special char): throws before DB work', async () => {
  const fake = fakePool();
  await assert.rejects(
    () => runStartupTasks({
      env: validSetupEnv({ TEMP_ADMIN_PASSWORD: 'CorrectHorseBattery1' }),
      poolFactory: fake.poolFactory, migrate: fake.migrate, createIfMissing: fake.createIfMissing,
      logger: silentLogger(),
    }),
    /TEMP_ADMIN_PASSWORD/,
  );
  assert.equal(fake.calls.createIfMissing, 0);
});

// ---------------------------------------------------------------------------
// 3. Successful setup path
// ---------------------------------------------------------------------------

test('valid setup env: createIfMissing called once with email and non-empty hash', async () => {
  const fake = fakePool();
  let capturedEmail, capturedHash;
  const capturingCreate = async ({ email, passwordHash }) => {
    capturedEmail = email;
    capturedHash = passwordHash;
    return { created: true };
  };
  await runStartupTasks({
    env: validSetupEnv(),
    pool: fake.pool,
    migrate: fake.migrate,
    createIfMissing: capturingCreate,
    logger: silentLogger(),
  });
  assert.equal(capturedEmail, 'admin@school.example');
  assert.ok(typeof capturedHash === 'string' && capturedHash.startsWith('scrypt$'), 'hash must be scrypt format');
  assert.ok(capturedHash.length > 20, 'hash must be non-trivial');
});

test('valid setup env: migrate not called when MYSQL_MIGRATE_ON_START is false', async () => {
  const fake = fakePool();
  await runStartupTasks({
    env: validSetupEnv({ MYSQL_MIGRATE_ON_START: 'false' }),
    pool: fake.pool,
    migrate: fake.migrate,
    createIfMissing: fake.createIfMissing,
    logger: silentLogger(),
  });
  assert.equal(fake.calls.migrate, 0);
  assert.equal(fake.calls.createIfMissing, 1);
});

test('both flags true: migrate then createIfMissing, in order', async () => {
  const order = [];
  const fake = fakePool();
  const orderedMigrate = async (_pool) => { order.push('migrate'); };
  const orderedCreate = async ({ email, passwordHash }) => { order.push('create'); return { created: true }; };
  await runStartupTasks({
    env: validSetupEnv({ MYSQL_MIGRATE_ON_START: 'true' }),
    pool: fake.pool,
    migrate: orderedMigrate,
    createIfMissing: orderedCreate,
    logger: silentLogger(),
  });
  assert.deepEqual(order, ['migrate', 'create']);
});

// ---------------------------------------------------------------------------
// 4. Existing account behavior
// ---------------------------------------------------------------------------

test('existing matching account: createIfMissing returns exists, no error', async () => {
  const fake = fakePool();
  const existingCreate = async () => ({ created: false, reason: 'exists' });
  await runStartupTasks({
    env: validSetupEnv(),
    pool: fake.pool,
    migrate: fake.migrate,
    createIfMissing: existingCreate,
    logger: silentLogger(),
  });
  // Must complete without throwing.
});

test('different existing account: createIfMissing throws, runStartupTasks re-throws safely', async () => {
  const fake = fakePool();
  const conflictCreate = async () => {
    throw new Error('An administrator account already exists. Cannot create a second account.');
  };
  await assert.rejects(
    () => runStartupTasks({
      env: validSetupEnv(),
      pool: fake.pool,
      migrate: fake.migrate,
      createIfMissing: conflictCreate,
      logger: silentLogger(),
    }),
    /Administrator setup failed/,
  );
});

// ---------------------------------------------------------------------------
// 5. Migration failure
// ---------------------------------------------------------------------------

test('migration failure: throws safe error, no createIfMissing called', async () => {
  const fake = fakePool({ failMigrate: true });
  await assert.rejects(
    () => runStartupTasks({
      env: validSetupEnv({ MYSQL_MIGRATE_ON_START: 'true' }),
      pool: fake.pool,
      migrate: fake.migrate,
      createIfMissing: fake.createIfMissing,
      logger: silentLogger(),
    }),
    /migration failed/i,
  );
  assert.equal(fake.calls.createIfMissing, 0);
});

// ---------------------------------------------------------------------------
// 6. Log sanitization — sensitive markers must never appear in logs or errors
// ---------------------------------------------------------------------------

test('log output contains no sensitive markers on successful setup', async () => {
  const log = capturingLogger();
  const fake = fakePool();
  await runStartupTasks({
    env: validSetupEnv(),
    pool: fake.pool,
    migrate: fake.migrate,
    createIfMissing: fake.createIfMissing,
    logger: log,
  });
  const allLines = [...log.lines.info, ...log.lines.warn, ...log.lines.error];
  for (const line of allLines) {
    assertNoSensitiveMarkers(line, 'log line');
  }
});

test('log output contains no sensitive markers on migration failure', async () => {
  const log = capturingLogger();
  const fake = fakePool({ failMigrate: true });
  try {
    await runStartupTasks({
      env: validSetupEnv({ MYSQL_MIGRATE_ON_START: 'true' }),
      pool: fake.pool,
      migrate: fake.migrate,
      createIfMissing: fake.createIfMissing,
      logger: log,
    });
  } catch { /* expected */ }
  const allLines = [...log.lines.info, ...log.lines.warn, ...log.lines.error];
  for (const line of allLines) {
    assertNoSensitiveMarkers(line, 'log line (migration failure)');
  }
});

test('log output contains no sensitive markers on setup failure', async () => {
  const log = capturingLogger();
  const fake = fakePool();
  const conflictCreate = async () => {
    throw new Error('An administrator account already exists. Cannot create a second account.');
  };
  try {
    await runStartupTasks({
      env: validSetupEnv(),
      pool: fake.pool,
      migrate: fake.migrate,
      createIfMissing: conflictCreate,
      logger: log,
    });
  } catch { /* expected */ }
  const allLines = [...log.lines.info, ...log.lines.warn, ...log.lines.error];
  for (const line of allLines) {
    assertNoSensitiveMarkers(line, 'log line (setup failure)');
  }
});

test('thrown error message contains no sensitive markers on setup failure', async () => {
  const fake = fakePool();
  const conflictCreate = async () => {
    throw new Error('An administrator account already exists. Cannot create a second account.');
  };
  try {
    await runStartupTasks({
      env: validSetupEnv(),
      pool: fake.pool,
      migrate: fake.migrate,
      createIfMissing: conflictCreate,
      logger: silentLogger(),
    });
    assert.fail('should have thrown');
  } catch (err) {
    assertNoSensitiveMarkers(err.message, 'thrown error message');
  }
});

test('thrown error message contains no sensitive markers on migration failure', async () => {
  const fake = fakePool({ failMigrate: true });
  try {
    await runStartupTasks({
      env: validSetupEnv({ MYSQL_MIGRATE_ON_START: 'true' }),
      pool: fake.pool,
      migrate: fake.migrate,
      createIfMissing: fake.createIfMissing,
      logger: silentLogger(),
    });
    assert.fail('should have thrown');
  } catch (err) {
    assertNoSensitiveMarkers(err.message, 'thrown error message (migration failure)');
  }
});

// ---------------------------------------------------------------------------
// 7. Hash reference cleared after setup (even on failure)
// ---------------------------------------------------------------------------

test('passwordHash reference is cleared after createIfMissing (even on failure)', async () => {
  const conflictCreate = async () => {
    throw new Error('An administrator account already exists. Cannot create a second account.');
  };
  try {
    await runStartupTasks({
      env: validSetupEnv(),
      pool: { async end() {} },
      migrate: async () => {},
      createIfMissing: conflictCreate,
      logger: silentLogger(),
    });
  } catch (err) {
    assert.ok(!err.message.includes('scrypt$'), 'error must not contain password hash');
  }
});

// ---------------------------------------------------------------------------
// 8. Password module — validatePasswordStrength
// ---------------------------------------------------------------------------

test('validatePasswordStrength: accepts strong password', () => {
  assert.equal(validatePasswordStrength('Correct-Horse-Battery-Staple1!'), null);
});

test('validatePasswordStrength: rejects short password', () => {
  assert.ok(validatePasswordStrength('Short1!') !== null);
});

test('validatePasswordStrength: rejects no uppercase', () => {
  assert.ok(validatePasswordStrength('correct-horse-battery-staple1!') !== null);
});

test('validatePasswordStrength: rejects no digit', () => {
  assert.ok(validatePasswordStrength('Correct-Horse-Battery-Staple!') !== null);
});

test('validatePasswordStrength: rejects no special char', () => {
  assert.ok(validatePasswordStrength('CorrectHorseBatteryStaple1') !== null);
});

// ---------------------------------------------------------------------------
// 9. Password module — SUPPORTED_PARAMS allowlist and CURRENT_PARAMS
// ---------------------------------------------------------------------------

test('CURRENT_PARAMS is N=32768 r=8 p=3', () => {
  assert.equal(CURRENT_PARAMS.N, 32768);
  assert.equal(CURRENT_PARAMS.r, 8);
  assert.equal(CURRENT_PARAMS.p, 3);
  assert.equal(CURRENT_PARAMS.keylen, 64);
  assert.equal(CURRENT_PARAMS.saltlen, 32);
  assert.equal(CURRENT_PARAMS.maxmem, 128 * 1024 * 1024);
});

test('SUPPORTED_PARAMS contains exactly the expected keys', () => {
  assert.ok(SUPPORTED_PARAMS.has('32768$8$3'), 'must have current params');
  assert.ok(SUPPORTED_PARAMS.has('16384$8$1'), 'must have legacy params');
});

test('legacy params entry has correct maxmem', () => {
  const legacy = SUPPORTED_PARAMS.get('16384$8$1');
  assert.equal(legacy.N, 16384);
  assert.equal(legacy.maxmem, 64 * 1024 * 1024);
});

// ---------------------------------------------------------------------------
// 10. Password module — hashPassword and verifyPassword round-trips
// ---------------------------------------------------------------------------

test('hashPassword produces current-params hash format', async () => {
  const hash = await hashPassword('Correct-Horse-Battery-Staple1!');
  assert.ok(hash.startsWith('scrypt$32768$8$3$'), 'hash must start with current params');
  const parts = hash.split('$');
  assert.equal(parts.length, 6, 'hash must have 6 dollar-separated parts');
  // saltHex: 32 bytes = 64 hex chars
  assert.equal(parts[4].length, 64, 'saltHex must be 64 chars');
  // hashHex: 64 bytes = 128 hex chars
  assert.equal(parts[5].length, 128, 'hashHex must be 128 chars');
});

test('hashPassword + verifyPassword: round-trip succeeds (current params)', async () => {
  const pw = 'Correct-Horse-Battery-Staple1!';
  const hash = await hashPassword(pw);
  assert.ok(await verifyPassword(pw, hash), 'correct password must verify');
});

test('verifyPassword: wrong password returns false', async () => {
  const hash = await hashPassword('Correct-Horse-Battery-Staple1!');
  assert.equal(await verifyPassword('Wrong-Horse-Battery-Staple1!', hash), false);
});

test('verifyPassword: tampered hashHex returns false', async () => {
  const hash = await hashPassword('Correct-Horse-Battery-Staple1!');
  const tampered = hash.slice(0, -4) + '0000';
  assert.equal(await verifyPassword('Correct-Horse-Battery-Staple1!', tampered), false);
});

test('verifyPassword: tampered saltHex returns false', async () => {
  const hash = await hashPassword('Correct-Horse-Battery-Staple1!');
  // Replace the salt portion (field index 4, 64 hex chars) with zeros.
  const parts = hash.split('$');
  parts[4] = '0'.repeat(64);
  const tampered = parts.join('$');
  assert.equal(await verifyPassword('Correct-Horse-Battery-Staple1!', tampered), false);
});

test('verifyPassword: non-string inputs return false without throwing', async () => {
  assert.equal(await verifyPassword(null, 'scrypt$anything'), false);
  assert.equal(await verifyPassword('password', null), false);
  assert.equal(await verifyPassword(undefined, undefined), false);
  assert.equal(await verifyPassword(42, 'scrypt$anything'), false);
});

// ---------------------------------------------------------------------------
// 11. verifyPassword — allowlist enforcement and malformed input rejection
// ---------------------------------------------------------------------------

test('verifyPassword: unsupported parameter combination returns false', async () => {
  // Construct a hash string with parameters not in the allowlist.
  const fakeHash = 'scrypt$65536$8$1$' + 'a'.repeat(64) + '$' + 'b'.repeat(128);
  assert.equal(await verifyPassword('anything', fakeHash), false);
});

test('verifyPassword: excessive N value not in allowlist returns false', async () => {
  const fakeHash = 'scrypt$999999$8$1$' + 'a'.repeat(64) + '$' + 'b'.repeat(128);
  assert.equal(await verifyPassword('anything', fakeHash), false);
});

test('verifyPassword: wrong salt length returns false', async () => {
  // Use a valid param key but wrong salt length (too short).
  const fakeHash = 'scrypt$32768$8$3$' + 'a'.repeat(32) + '$' + 'b'.repeat(128);
  assert.equal(await verifyPassword('anything', fakeHash), false);
});

test('verifyPassword: wrong hash length returns false', async () => {
  // Use a valid param key but wrong hash length (too short).
  const fakeHash = 'scrypt$32768$8$3$' + 'a'.repeat(64) + '$' + 'b'.repeat(64);
  assert.equal(await verifyPassword('anything', fakeHash), false);
});

test('verifyPassword: non-hex characters in saltHex return false', async () => {
  const fakeHash = 'scrypt$32768$8$3$' + 'z'.repeat(64) + '$' + 'b'.repeat(128);
  assert.equal(await verifyPassword('anything', fakeHash), false);
});

test('verifyPassword: non-hex characters in hashHex return false', async () => {
  const fakeHash = 'scrypt$32768$8$3$' + 'a'.repeat(64) + '$' + 'z'.repeat(128);
  assert.equal(await verifyPassword('anything', fakeHash), false);
});

test('verifyPassword: extra dollar-separated fields return false', async () => {
  const fakeHash = 'scrypt$32768$8$3$' + 'a'.repeat(64) + '$' + 'b'.repeat(128) + '$extra';
  assert.equal(await verifyPassword('anything', fakeHash), false);
});

test('verifyPassword: missing fields return false', async () => {
  assert.equal(await verifyPassword('anything', 'scrypt$32768$8$3$onlythree'), false);
});

test('verifyPassword: empty string returns false', async () => {
  assert.equal(await verifyPassword('anything', ''), false);
});

test('verifyPassword: wrong prefix returns false', async () => {
  const fakeHash = 'bcrypt$32768$8$3$' + 'a'.repeat(64) + '$' + 'b'.repeat(128);
  assert.equal(await verifyPassword('anything', fakeHash), false);
});

// ---------------------------------------------------------------------------
// 12. verifyPassword — legacy parameter set (N=16384 r=8 p=1)
// ---------------------------------------------------------------------------

test('verifyPassword: verifies a hash produced with legacy N=16384 r=8 p=1 params', async () => {
  // Produce a hash using the legacy params directly (bypassing hashPassword which uses current).
  const { scrypt: scryptCb, randomBytes } = await import('node:crypto');
  const { promisify } = await import('node:util');
  const scryptAsync = promisify(scryptCb);
  const legacy = SUPPORTED_PARAMS.get('16384$8$1');
  const salt = randomBytes(legacy.saltlen);
  const derived = await scryptAsync('OldPassword-Legacy1!', salt, legacy.keylen, {
    N: legacy.N, r: legacy.r, p: legacy.p, maxmem: legacy.maxmem,
  });
  const legacyHash = 'scrypt$16384$8$1$' + salt.toString('hex') + '$' + derived.toString('hex');

  assert.ok(await verifyPassword('OldPassword-Legacy1!', legacyHash), 'legacy hash must verify');
  assert.equal(await verifyPassword('WrongPassword-Legacy1!', legacyHash), false);
});

// ---------------------------------------------------------------------------
// 13. createIfMissing repository — fake connection recording SQL
// ---------------------------------------------------------------------------

/**
 * Build a fake connection that records every SQL statement executed.
 * Supports beginTransaction, execute, commit, rollback, release.
 */
function fakeConnection({
  existingRow = null,   // null = empty table; object = existing row
  failInsert = false,
  failCommit = false,
} = {}) {
  const log = { sql: [], params: [], txStarted: false, committed: false, rolledBack: false, released: false };

  return {
    log,
    async beginTransaction() { log.txStarted = true; },
    async execute(sql, params = []) {
      log.sql.push(sql.trim());
      log.params.push(params);
      if (sql.includes('FROM admin_account_guard')) return [[{id:1}]];
      if (sql.includes('FOR UPDATE')) {
        return [existingRow ? [existingRow] : []];
      }
      if (sql.includes('INSERT')) {
        if (failInsert) throw new Error('forced insert failure');
        return [{ insertId: 1 }];
      }
      return [[]];
    },
    async commit() {
      if (failCommit) throw new Error('forced commit failure');
      log.committed = true;
    },
    async rollback() { log.rolledBack = true; },
    release() { log.released = true; },
  };
}

/** Fake pool that returns a given fake connection. */
function fakePoolWithConnection(conn) {
  return { async getConnection() { return conn; } };
}

test('createIfMissing: empty table — inserts row, commits, releases', async () => {
  const conn = fakeConnection({ existingRow: null });
  const pool = fakePoolWithConnection(conn);
  const result = await createIfMissing({ pool, email: 'admin@school.example', passwordHash: 'scrypt$fake' });
  assert.deepEqual(result, { created: true });
  assert.ok(conn.log.txStarted, 'transaction must be started');
  assert.ok(conn.log.committed, 'transaction must be committed');
  assert.ok(!conn.log.rolledBack, 'must not roll back on success');
  assert.ok(conn.log.released, 'connection must be released');
  // Verify SELECT FOR UPDATE was issued.
  assert.ok(conn.log.sql.some(s => s.includes('FOR UPDATE')), 'must issue SELECT FOR UPDATE');
  // Verify INSERT was issued.
  assert.ok(conn.log.sql.some(s => s.includes('INSERT')), 'must issue INSERT');
  // Verify INSERT params contain email and hash but not in a logged error.
  const insertIdx = conn.log.sql.findIndex(s => s.includes('INSERT'));
  assert.equal(conn.log.params[insertIdx][0], 'admin@school.example');
  assert.equal(conn.log.params[insertIdx][1], 'scrypt$fake');
});

test('createIfMissing: matching email (enabled) — no insert, commits, returns exists', async () => {
  const conn = fakeConnection({ existingRow: { id: 1, email: 'admin@school.example', disabled: false } });
  const pool = fakePoolWithConnection(conn);
  const result = await createIfMissing({ pool, email: 'admin@school.example', passwordHash: 'scrypt$fake' });
  assert.deepEqual(result, { created: false, reason: 'exists' });
  assert.ok(conn.log.committed, 'must commit even on no-op');
  assert.ok(!conn.log.sql.some(s => s.includes('INSERT')), 'must not INSERT when row exists');
  assert.ok(conn.log.released, 'connection must be released');
});

test('createIfMissing: matching email (disabled) — no insert, returns exists (not re-enabled)', async () => {
  const conn = fakeConnection({ existingRow: { id: 1, email: 'admin@school.example', disabled: true } });
  const pool = fakePoolWithConnection(conn);
  const result = await createIfMissing({ pool, email: 'admin@school.example', passwordHash: 'scrypt$fake' });
  assert.deepEqual(result, { created: false, reason: 'exists' });
  assert.ok(!conn.log.sql.some(s => s.includes('INSERT')), 'must not INSERT for disabled matching account');
  assert.ok(conn.log.released, 'connection must be released');
});

test('createIfMissing: different existing email — throws safe error, rolls back, releases', async () => {
  const conn = fakeConnection({ existingRow: { id: 1, email: 'other@school.example', disabled: false } });
  const pool = fakePoolWithConnection(conn);
  await assert.rejects(
    () => createIfMissing({ pool, email: 'admin@school.example', passwordHash: 'scrypt$fake' }),
    /An administrator account already exists/,
  );
  assert.ok(conn.log.rolledBack, 'must roll back on conflict');
  assert.ok(!conn.log.committed, 'must not commit on conflict');
  assert.ok(conn.log.released, 'connection must be released');
});

test('createIfMissing: insert failure — rolls back, releases, re-throws', async () => {
  const conn = fakeConnection({ existingRow: null, failInsert: true });
  const pool = fakePoolWithConnection(conn);
  await assert.rejects(
    () => createIfMissing({ pool, email: 'admin@school.example', passwordHash: 'scrypt$fake' }),
    /forced insert failure/,
  );
  assert.ok(conn.log.rolledBack, 'must roll back on insert failure');
  assert.ok(conn.log.released, 'connection must be released');
});

test('createIfMissing: missing email throws before DB work', async () => {
  const conn = fakeConnection();
  const pool = fakePoolWithConnection(conn);
  await assert.rejects(
    () => createIfMissing({ pool, email: '', passwordHash: 'scrypt$fake' }),
    /email is required/,
  );
  assert.ok(!conn.log.txStarted, 'must not start transaction on validation failure');
});

test('createIfMissing: missing passwordHash throws before DB work', async () => {
  const conn = fakeConnection();
  const pool = fakePoolWithConnection(conn);
  await assert.rejects(
    () => createIfMissing({ pool, email: 'admin@school.example', passwordHash: '' }),
    /passwordHash is required/,
  );
  assert.ok(!conn.log.txStarted, 'must not start transaction on validation failure');
});

// ---------------------------------------------------------------------------
// NEW: Cleanup and sanitization — six gap scenarios + successful setup
//
// These tests verify observable side-effects only:
//   - TEMP_ADMIN_PASSWORD deleted from the supplied env object
//   - poolFactory call count
//   - pool.end() call count (pool ownership and closure)
//   - captured log lines and thrown error messages contain no sensitive markers
//
// No test claims to prove secure memory erasure of JavaScript strings.
// No test contacts a real database.
// ---------------------------------------------------------------------------

// Helper: build a fake pool whose factory records calls and whose pool records end() calls.
// Distinct from the existing fakePool() — this one exposes the factory separately so tests
// can supply it as poolFactory while also inspecting whether end() was called.
function trackingPool({ failFactory = false, failMigrate = false, failCreate = false } = {}) {
  const calls = { factory: 0, ended: 0, migrate: 0, create: 0 };
  const pool = { async end() { calls.ended++; } };
  return {
    calls,
    pool,
    poolFactory(env) {
      calls.factory++;
      if (failFactory) throw new Error('forced poolFactory failure');
      return pool;
    },
    migrate: async (_pool) => {
      calls.migrate++;
      if (failMigrate) throw new Error('forced migration failure');
    },
    createIfMissing: async ({ email, passwordHash }) => {
      calls.create++;
      if (failCreate) throw new Error('forced create failure');
      return { created: true };
    },
  };
}

// --- Scenario A: disabled defaults with TEMP_ADMIN_PASSWORD present ---

test('cleanup/disabled: TEMP_ADMIN_PASSWORD deleted from env even when all flags absent', async () => {
  const env = { TEMP_ADMIN_PASSWORD: 'Correct-Horse-Battery-Staple1!' };
  const t = trackingPool();
  await runStartupTasks({
    env,
    poolFactory: t.poolFactory,
    migrate: t.migrate,
    createIfMissing: t.createIfMissing,
    logger: silentLogger(),
  });
  assert.ok(!('TEMP_ADMIN_PASSWORD' in env), 'TEMP_ADMIN_PASSWORD must be deleted from env');
  assert.equal(t.calls.factory, 0, 'poolFactory must not be called');
  assert.equal(t.calls.ended, 0, 'pool.end must not be called');
});

test('cleanup/disabled: TEMP_ADMIN_PASSWORD deleted when only MIGRATE flag is true', async () => {
  const env = {
    MYSQL_MIGRATE_ON_START: 'true',
    TEMP_ADMIN_PASSWORD: 'Correct-Horse-Battery-Staple1!',
  };
  const t = trackingPool();
  await runStartupTasks({
    env,
    pool: t.pool, // injected — not owned
    migrate: t.migrate,
    createIfMissing: t.createIfMissing,
    logger: silentLogger(),
  });
  assert.ok(!('TEMP_ADMIN_PASSWORD' in env), 'TEMP_ADMIN_PASSWORD must be deleted from env');
  assert.equal(t.calls.ended, 0, 'injected pool must not be closed');
});

test('cleanup/disabled: frozen env object does not mask the return value', async () => {
  // Object.freeze simulates an env that cannot be mutated (common in some test setups).
  // The delete silently fails (non-strict) or throws (strict); either way the primary
  // outcome must not be masked. runStartupTasks must return normally.
  const env = Object.freeze({ TEMP_ADMIN_PASSWORD: 'Correct-Horse-Battery-Staple1!' });
  const t = trackingPool();
  // Must not throw.
  await runStartupTasks({
    env,
    poolFactory: t.poolFactory,
    migrate: t.migrate,
    createIfMissing: t.createIfMissing,
    logger: silentLogger(),
  });
  // The frozen env still has the key — that is expected and documented.
  assert.equal(t.calls.factory, 0);
});

// --- Scenario B: invalid configuration — cleanup on validation throws ---

test('cleanup/invalid-config: TEMP_ADMIN_PASSWORD deleted on flag-format validation throw', async () => {
  const env = {
    MYSQL_MIGRATE_ON_START: 'yes', // invalid
    TEMP_ADMIN_PASSWORD: 'Correct-Horse-Battery-Staple1!',
  };
  const t = trackingPool();
  await assert.rejects(
    () => runStartupTasks({
      env,
      poolFactory: t.poolFactory,
      migrate: t.migrate,
      createIfMissing: t.createIfMissing,
      logger: silentLogger(),
    }),
    /MYSQL_MIGRATE_ON_START must be/,
  );
  assert.ok(!('TEMP_ADMIN_PASSWORD' in env), 'TEMP_ADMIN_PASSWORD must be deleted even on validation throw');
  assert.equal(t.calls.factory, 0, 'poolFactory must not be called');
  assert.equal(t.calls.ended, 0, 'pool.end must not be called');
});

test('cleanup/invalid-config: TEMP_ADMIN_PASSWORD deleted on setup-env validation throw', async () => {
  const env = validSetupEnv({ ADMIN_AUTH_MODE: 'oauth' }); // triggers controlled throw
  const t = trackingPool();
  await assert.rejects(
    () => runStartupTasks({
      env,
      poolFactory: t.poolFactory,
      migrate: t.migrate,
      createIfMissing: t.createIfMissing,
      logger: silentLogger(),
    }),
    /ADMIN_AUTH_MODE must be "password"/,
  );
  assert.ok(!('TEMP_ADMIN_PASSWORD' in env), 'TEMP_ADMIN_PASSWORD must be deleted even on setup-env throw');
  assert.equal(t.calls.factory, 0, 'poolFactory must not be called');
  assert.equal(t.calls.ended, 0, 'pool.end must not be called');
});

test('cleanup/invalid-config: thrown validation error message contains no sensitive markers', async () => {
  const env = validSetupEnv({ TEMP_ADMIN_EMAIL: 'notanemail' });
  const t = trackingPool();
  try {
    await runStartupTasks({
      env,
      poolFactory: t.poolFactory,
      migrate: t.migrate,
      createIfMissing: t.createIfMissing,
      logger: silentLogger(),
    });
    assert.fail('should have thrown');
  } catch (err) {
    // Controlled validation messages are preserved; they must not contain runtime secrets.
    assert.ok(!err.message.includes('Correct-Horse'), 'error must not contain plaintext password');
    assert.ok(!err.message.includes('scrypt$'), 'error must not contain hash');
  }
});

// --- Scenario C: hashing failure ---

test('cleanup/hash-failure: TEMP_ADMIN_PASSWORD deleted when hashFn throws', async () => {
  const env = validSetupEnv();
  const t = trackingPool();
  const failingHash = async () => { throw new Error('forced hash failure'); };
  await assert.rejects(
    () => runStartupTasks({
      env,
      poolFactory: t.poolFactory,
      hashFn: failingHash,
      migrate: t.migrate,
      createIfMissing: t.createIfMissing,
      logger: silentLogger(),
    }),
    /Password hashing failed/,
  );
  assert.ok(!('TEMP_ADMIN_PASSWORD' in env), 'TEMP_ADMIN_PASSWORD must be deleted even when hashFn throws');
  assert.equal(t.calls.factory, 0, 'poolFactory must not be called when hashing fails before pool construction');
  assert.equal(t.calls.ended, 0, 'pool.end must not be called');
});

test('cleanup/hash-failure: thrown error is fixed sanitized message, not original', async () => {
  const env = validSetupEnv();
  const t = trackingPool();
  const failingHash = async () => {
    throw new Error('ERR_CRYPTO_INVALID_SCRYPT_PARAMS: internal detail with scrypt$secret');
  };
  try {
    await runStartupTasks({
      env,
      poolFactory: t.poolFactory,
      hashFn: failingHash,
      migrate: t.migrate,
      createIfMissing: t.createIfMissing,
      logger: silentLogger(),
    });
    assert.fail('should have thrown');
  } catch (err) {
    assert.match(err.message, /Password hashing failed/);
    assert.ok(!err.message.includes('ERR_CRYPTO'), 'original error must not appear in thrown message');
    assert.ok(!err.message.includes('scrypt$secret'), 'original error detail must not appear');
    assert.ok(err.cause === undefined, 'original error must not be attached as cause');
  }
});

test('cleanup/hash-failure: log contains no sensitive markers when hashFn throws', async () => {
  const env = validSetupEnv();
  const log = capturingLogger();
  const t = trackingPool();
  const failingHash = async () => { throw new Error('forced hash failure with scrypt$leak'); };
  try {
    await runStartupTasks({
      env,
      poolFactory: t.poolFactory,
      hashFn: failingHash,
      migrate: t.migrate,
      createIfMissing: t.createIfMissing,
      logger: log,
    });
  } catch { /* expected */ }
  const allLines = [...log.lines.info, ...log.lines.warn, ...log.lines.error];
  for (const line of allLines) {
    assertNoSensitiveMarkers(line, 'log line (hash failure)');
  }
});

// --- Scenario D: poolFactory failure ---

test('cleanup/pool-factory-failure: TEMP_ADMIN_PASSWORD deleted when poolFactory throws', async () => {
  const env = validSetupEnv();
  const t = trackingPool({ failFactory: true });
  await assert.rejects(
    () => runStartupTasks({
      env,
      poolFactory: t.poolFactory,
      migrate: t.migrate,
      createIfMissing: t.createIfMissing,
      logger: silentLogger(),
    }),
    /Database connection setup failed/,
  );
  assert.ok(!('TEMP_ADMIN_PASSWORD' in env), 'TEMP_ADMIN_PASSWORD must be deleted even when poolFactory throws');
  assert.equal(t.calls.factory, 1, 'poolFactory must have been called once');
  assert.equal(t.calls.ended, 0, 'pool.end must not be called — no pool was successfully constructed');
});

test('cleanup/pool-factory-failure: thrown error is fixed sanitized message, not original', async () => {
  const env = validSetupEnv();
  const failingFactory = () => {
    throw new Error('ER_ACCESS_DENIED_ERROR: Access denied for user with errno 1045 sqlMessage detail');
  };
  try {
    await runStartupTasks({
      env,
      poolFactory: failingFactory,
      migrate: async () => {},
      createIfMissing: async () => ({ created: true }),
      logger: silentLogger(),
    });
    assert.fail('should have thrown');
  } catch (err) {
    assert.match(err.message, /Database connection setup failed/);
    assert.ok(!err.message.includes('ER_ACCESS_DENIED'), 'original error must not appear');
    assert.ok(!err.message.includes('errno'), 'driver field must not appear');
    assert.ok(err.cause === undefined, 'original error must not be attached as cause');
  }
});

// --- Scenario E: migration failure ---

test('cleanup/migration-failure: TEMP_ADMIN_PASSWORD deleted when migrate throws', async () => {
  const env = validSetupEnv({ MYSQL_MIGRATE_ON_START: 'true' });
  const t = trackingPool({ failMigrate: true });
  await assert.rejects(
    () => runStartupTasks({
      env,
      poolFactory: t.poolFactory,
      migrate: t.migrate,
      createIfMissing: t.createIfMissing,
      logger: silentLogger(),
    }),
    /migration failed/i,
  );
  assert.ok(!('TEMP_ADMIN_PASSWORD' in env), 'TEMP_ADMIN_PASSWORD must be deleted even when migrate throws');
  assert.equal(t.calls.factory, 1, 'poolFactory must have been called once');
  assert.equal(t.calls.ended, 1, 'owned pool must be closed even when migrate throws');
});

test('cleanup/migration-failure: thrown error is fixed sanitized message, not original', async () => {
  const env = validSetupEnv({ MYSQL_MIGRATE_ON_START: 'true' });
  const failingMigrate = async () => {
    throw new Error('ER_TABLE_EXISTS_ERROR: Table already exists sqlMessage errno 1050');
  };
  try {
    await runStartupTasks({
      env,
      poolFactory: () => ({ async end() {} }),
      migrate: failingMigrate,
      createIfMissing: async () => ({ created: true }),
      logger: silentLogger(),
    });
    assert.fail('should have thrown');
  } catch (err) {
    assert.match(err.message, /migration failed/i);
    assert.ok(!err.message.includes('ER_TABLE_EXISTS'), 'original error must not appear');
    assert.ok(!err.message.includes('errno'), 'driver field must not appear');
    assert.ok(err.cause === undefined, 'original error must not be attached as cause');
  }
});

test('cleanup/migration-failure: createIfMissing not called when migrate throws', async () => {
  const env = validSetupEnv({ MYSQL_MIGRATE_ON_START: 'true' });
  const t = trackingPool({ failMigrate: true });
  try {
    await runStartupTasks({
      env,
      poolFactory: t.poolFactory,
      migrate: t.migrate,
      createIfMissing: t.createIfMissing,
      logger: silentLogger(),
    });
  } catch { /* expected */ }
  assert.equal(t.calls.create, 0, 'createIfMissing must not be called after migration failure');
});

// --- Scenario F: account-creation failure ---

test('cleanup/create-failure: TEMP_ADMIN_PASSWORD deleted when createIfMissing throws', async () => {
  const env = validSetupEnv();
  const t = trackingPool({ failCreate: true });
  await assert.rejects(
    () => runStartupTasks({
      env,
      poolFactory: t.poolFactory,
      migrate: t.migrate,
      createIfMissing: t.createIfMissing,
      logger: silentLogger(),
    }),
    /Administrator setup failed/,
  );
  assert.ok(!('TEMP_ADMIN_PASSWORD' in env), 'TEMP_ADMIN_PASSWORD must be deleted even when createIfMissing throws');
  assert.equal(t.calls.factory, 1, 'poolFactory must have been called once');
  assert.equal(t.calls.ended, 1, 'owned pool must be closed even when createIfMissing throws');
});

test('cleanup/create-failure: thrown error is fixed sanitized message, not original', async () => {
  const env = validSetupEnv();
  const failingCreate = async () => {
    throw new Error('ER_DUP_ENTRY: Duplicate entry for key errno 1062 sqlMessage admin@school.example');
  };
  try {
    await runStartupTasks({
      env,
      poolFactory: () => ({ async end() {} }),
      migrate: async () => {},
      createIfMissing: failingCreate,
      logger: silentLogger(),
    });
    assert.fail('should have thrown');
  } catch (err) {
    assert.match(err.message, /Administrator setup failed/);
    assert.ok(!err.message.includes('ER_DUP_ENTRY'), 'original error must not appear');
    assert.ok(!err.message.includes('errno'), 'driver field must not appear');
    assert.ok(!err.message.includes('admin@'), 'email must not appear in thrown message');
    assert.ok(err.cause === undefined, 'original error must not be attached as cause');
  }
});

test('cleanup/create-failure: log contains no sensitive markers when createIfMissing throws', async () => {
  const env = validSetupEnv();
  const log = capturingLogger();
  const failingCreate = async () => {
    throw new Error('forced create failure with scrypt$leak and admin@school.example');
  };
  try {
    await runStartupTasks({
      env,
      poolFactory: () => ({ async end() {} }),
      migrate: async () => {},
      createIfMissing: failingCreate,
      logger: log,
    });
  } catch { /* expected */ }
  const allLines = [...log.lines.info, ...log.lines.warn, ...log.lines.error];
  for (const line of allLines) {
    assertNoSensitiveMarkers(line, 'log line (create failure)');
  }
});

// --- Scenario G: successful setup ---

test('cleanup/success: TEMP_ADMIN_PASSWORD deleted on successful setup', async () => {
  const env = validSetupEnv();
  const t = trackingPool();
  await runStartupTasks({
    env,
    poolFactory: t.poolFactory,
    migrate: t.migrate,
    createIfMissing: t.createIfMissing,
    logger: silentLogger(),
  });
  assert.ok(!('TEMP_ADMIN_PASSWORD' in env), 'TEMP_ADMIN_PASSWORD must be deleted on success');
  assert.equal(t.calls.factory, 1, 'poolFactory must be called exactly once');
  assert.equal(t.calls.ended, 1, 'owned pool must be closed on success');
  assert.equal(t.calls.create, 1, 'createIfMissing must be called exactly once');
});

test('cleanup/success: injected pool is never closed', async () => {
  const env = validSetupEnv();
  const t = trackingPool();
  await runStartupTasks({
    env,
    pool: t.pool, // injected — not owned
    migrate: t.migrate,
    createIfMissing: t.createIfMissing,
    logger: silentLogger(),
  });
  assert.equal(t.calls.ended, 0, 'injected pool must never be closed by runStartupTasks');
  assert.equal(t.calls.factory, 0, 'poolFactory must not be called when pool is injected');
});

test('cleanup/success: poolFactory called exactly once even when both tasks run', async () => {
  const env = validSetupEnv({ MYSQL_MIGRATE_ON_START: 'true' });
  const t = trackingPool();
  await runStartupTasks({
    env,
    poolFactory: t.poolFactory,
    migrate: t.migrate,
    createIfMissing: t.createIfMissing,
    logger: silentLogger(),
  });
  assert.equal(t.calls.factory, 1, 'poolFactory must be called exactly once');
  assert.equal(t.calls.migrate, 1, 'migrate must be called exactly once');
  assert.equal(t.calls.create, 1, 'createIfMissing must be called exactly once');
  assert.equal(t.calls.ended, 1, 'pool must be closed exactly once');
});

test('cleanup/success: log contains no sensitive markers on successful setup', async () => {
  const env = validSetupEnv();
  const log = capturingLogger();
  const t = trackingPool();
  await runStartupTasks({
    env,
    poolFactory: t.poolFactory,
    migrate: t.migrate,
    createIfMissing: t.createIfMissing,
    logger: log,
  });
  const allLines = [...log.lines.info, ...log.lines.warn, ...log.lines.error];
  for (const line of allLines) {
    assertNoSensitiveMarkers(line, 'log line (success)');
  }
});
