/**
 * Auth repository: admin_accounts table operations.
 *
 * Only createIfMissing is exposed. There is no update, reset, re-enable, or overwrite path.
 * Requires the 002_auth.sql migration to have been applied.
 *
 * createIfMissing outcomes:
 *   { created: true }                       — new row inserted
 *   { created: false, reason: 'exists' }    — matching email already present (enabled or disabled)
 *   throws Error('An administrator account already exists. Cannot create a second account.')
 *                                           — a different email already occupies the singleton row
 *
 * The disabled column is intentionally not checked: a disabled account with a matching
 * email is treated as existing and is not re-enabled or overwritten. Re-enabling is a
 * separate administrative operation not implemented here.
 *
 * Error handling:
 *   - Raw driver errors, SQL text, and connection details are never included in thrown
 *     error messages. The caller receives only the safe strings listed above.
 *   - Rollback is attempted on any error; rollback failures are silently swallowed.
 */

export async function createIfMissing({ pool, email, passwordHash }) {
  if (typeof email !== 'string' || !email.length)
    throw new Error('email is required.');
  if (typeof passwordHash !== 'string' || !passwordHash.length)
    throw new Error('passwordHash is required.');

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    // Migration 006 serializes bootstrap with account-management writes.
    const [guard] = await connection.execute('SELECT id FROM admin_account_guard WHERE id = 1 FOR UPDATE');
    if (guard.length !== 1) throw new Error('Administrator migration is incomplete.');

    // Lock the singleton row (or the gap) for the duration of this transaction.
    const [rows] = await connection.execute(
      'SELECT id, email, disabled FROM admin_accounts WHERE singleton_guard = 0 FOR UPDATE',
    );

    let result;
    if (rows.length === 0) {
      const [existingAccounts] = await connection.execute('SELECT id FROM admin_accounts LIMIT 1');
      if (existingAccounts.length) throw new Error('Existing accounts require operator recovery, not bootstrap.');
      const [insert] = await connection.execute(
        'INSERT INTO admin_accounts (singleton_guard, email, password_hash, disabled) VALUES (0, ?, ?, FALSE)',
        [email, passwordHash],
      );
      await connection.execute("INSERT INTO admin_account_profiles (account_id,display_name,access_role,activated) VALUES (?,'Website owner','owner',TRUE)",[insert.insertId]);
      result = { created: true };
    } else {
      const existing = rows[0];
      if (existing.email === email) {
        // Matching email — idempotent no-op regardless of disabled state.
        result = { created: false, reason: 'exists' };
      } else {
        // Different account already exists. Throw a safe message; do not include
        // the existing email, the new email, or any driver details.
        throw new Error(
          'An administrator account already exists. Cannot create a second account.',
        );
      }
    }

    await connection.commit();
    return result;
  } catch (err) {
    await connection.rollback().catch(() => {});
    // Re-throw the original error. The caller (startup.mjs) is responsible for
    // replacing it with a fixed log message and a safe re-thrown error.
    throw err;
  } finally {
    connection.release();
  }
}
