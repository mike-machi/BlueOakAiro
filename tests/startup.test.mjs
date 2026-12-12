/**
 * Isolated tests for server/startup.mjs.
 * All database interactions use injected fakes. No real pool is created.
 * No real database is contacted. No secrets are read.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { runStartupTasks } from '../server/startup.mjs';
import { validatePasswordStrength } from '../server/password.mjs';
import { hashPassword, verifyPassword } from '../server/password.mjs';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function silentLogger() {
  return { info() {}, warn() {}, error() {} };
}

/** Fake pool that records calls and optionally throws. */
function fakePool({ failMigrate = false, failCreate = false } = {}) {
  const calls = { migrate: 0, createIfMissing: 0, ended: 0 };
  return {
    calls,
    pool: { async end() { calls.ended++; } },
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

// ---------------------------------------------------------------------------
// Disabled defaults — no database work
// ---------------------------------------------------------------------------

test('all flags absent: no pool created, no migrate, no createIfMissing', async () => {
  const fake = fakePool();
  await runStartupTasks({
    env: {},
    pool: fake.pool,
    migrate: fake.migrate,
    createIfMissing: fake.createIfMissing,
    logger: silentLogger(),
  });
  assert.equal(fake.calls.migrate, 0);
  assert.equal(fake.calls.createIfMissing, 0);
  // Pool.end is NOT called when no task ran (pool was injected, not owned).
  assert.equal(fake.calls.ended, 0);
});

test('MYSQL_MIGRATE_ON_START=false: no migrate called', async () => {
  const fake = fakePool();
  await runStartupTasks({
    env: { MYSQL_MIGRATE_ON_START: 'false' },
    pool: fake.pool,
    migrate: fake.migrate,
    createIfMissing: fake.createIfMissing,
    logger: silentLogger(),
  });
  assert.equal(fake.calls.migrate, 0);
  assert.equal(fake.calls.createIfMissing, 0);
});

test('TEMP_ADMIN_SETUP_ON_START=false: no createIfMissing called', async () => {
  const fake = fakePool();
  await runStartupTasks({
    env: { TEMP_ADMIN_SETUP_ON_START: 'false', TEMP_ADMIN_SETUP_CONFIRM_SHARED_DATABASE: 'false' },
    pool: fake.pool,
    migrate: fake.migrate,
    createIfMissing: fake.createIfMissing,
    logger: silentLogger(),
  });
  assert.equal(fake.calls.createIfMissing, 0);
});

test('only TEMP_ADMIN_SETUP_ON_START=true without CONFIRM flag: throws, no DB work', async () => {
  const fake = fakePool();
  await assert.rejects(
    () => runStartupTasks({
      env: { TEMP_ADMIN_SETUP_ON_START: 'true' },
      pool: fake.pool,
      migrate: fake.migrate,
      createIfMissing: fake.createIfMissing,
      logger: silentLogger(),
    }),
    /TEMP_ADMIN_SETUP_CONFIRM_SHARED_DATABASE/,
  );
  assert.equal(fake.calls.createIfMissing, 0);
  assert.equal(fake.calls.migrate, 0);
});

// ---------------------------------------------------------------------------
// Env var validation
// ---------------------------------------------------------------------------

test('invalid MYSQL_MIGRATE_ON_START value: throws before DB work', async () => {
  const fake = fakePool();
  await assert.rejects(
    () => runStartupTasks({
      env: { MYSQL_MIGRATE_ON_START: 'yes' },
      pool: fake.pool, migrate: fake.migrate, createIfMissing: fake.createIfMissing,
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
      pool: fake.pool, migrate: fake.migrate, createIfMissing: fake.createIfMissing,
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
      pool: fake.pool, migrate: fake.migrate, createIfMissing: fake.createIfMissing,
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
      pool: fake.pool, migrate: fake.migrate, createIfMissing: fake.createIfMissing,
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
      pool: fake.pool, migrate: fake.migrate, createIfMissing: fake.createIfMissing,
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
      pool: fake.pool, migrate: fake.migrate, createIfMissing: fake.createIfMissing,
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
      pool: fake.pool, migrate: fake.migrate, createIfMissing: fake.createIfMissing,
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
      pool: fake.pool, migrate: fake.migrate, createIfMissing: fake.createIfMissing,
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
      pool: fake.pool, migrate: fake.migrate, createIfMissing: fake.createIfMissing,
      logger: silentLogger(),
    }),
    /TEMP_ADMIN_PASSWORD/,
  );
  assert.equal(fake.calls.createIfMissing, 0);
});

// ---------------------------------------------------------------------------
// Successful setup path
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
// Existing account behavior
// ---------------------------------------------------------------------------

test('existing matching account: createIfMissing returns exists, no error', async () => {
  const fake = fakePool();
  const existingCreate = async () => ({ created: false, reason: 'exists' });
  // Should not throw
  await runStartupTasks({
    env: validSetupEnv(),
    pool: fake.pool,
    migrate: fake.migrate,
    createIfMissing: existingCreate,
    logger: silentLogger(),
  });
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
// Migration failure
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
// Password module unit tests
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

test('hashPassword + verifyPassword: round-trip succeeds', async () => {
  const pw = 'Correct-Horse-Battery-Staple1!';
  const hash = await hashPassword(pw);
  assert.ok(hash.startsWith('scrypt$'), 'hash must start with scrypt$');
  assert.ok(await verifyPassword(pw, hash), 'correct password must verify');
});

test('verifyPassword: wrong password returns false', async () => {
  const hash = await hashPassword('Correct-Horse-Battery-Staple1!');
  assert.equal(await verifyPassword('Wrong-Horse-Battery-Staple1!', hash), false);
});

test('verifyPassword: tampered hash returns false', async () => {
  const hash = await hashPassword('Correct-Horse-Battery-Staple1!');
  const tampered = hash.slice(0, -4) + '0000';
  assert.equal(await verifyPassword('Correct-Horse-Battery-Staple1!', tampered), false);
});

test('verifyPassword: non-string inputs return false without throwing', async () => {
  assert.equal(await verifyPassword(null, 'scrypt$anything'), false);
  assert.equal(await verifyPassword('password', null), false);
});

// ---------------------------------------------------------------------------
// Cleanup: hash reference cleared after setup
// ---------------------------------------------------------------------------

test('passwordHash reference is cleared after createIfMissing (even on failure)', async () => {
  // We cannot inspect the local variable directly, but we can confirm the task
  // completes (or throws safely) without leaking the hash in the error message.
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
    // Error message must not contain 'scrypt$' (the hash prefix).
    assert.ok(!err.message.includes('scrypt$'), 'error must not contain password hash');
  }
});
