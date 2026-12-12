/**
 * Auth repository: admin_accounts table operations.
 * Only createIfMissing is exposed. No password reset, no re-enable, no overwrite.
 * Requires the 002_auth.sql migration to have been applied.
 */

/**
 * createIfMissing({ pool, email, passwordHash })
 *
 * Transactionally inspects admin_accounts:
 *   - Empty table: inserts the new account. Returns { created: true }.
 *   - Existing row with matching email (any disabled state): no-op. Returns { created: false, reason: 'exists' }.
 *   - Existing row with different email: throws a safe error (no details about the existing account).
 *
 * Never resets, re-enables, or overwrites an existing account.
 * Never logs the passwordHash argument.
 *
 * @param {{ pool: object, email: string, passwordHash: string }} opts
 * @returns {Promise<{ created: boolean, reason?: string }>}
 */
export async function createIfMissing({ pool, email, passwordHash }) {
  if (typeof email !== 'string' || !email.length) throw new Error('email is required.');
  if (typeof passwordHash !== 'string' || !passwordHash.length) throw new Error('passwordHash is required.');

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    // Lock the singleton row (or the gap) for the duration of this transaction.
    const [rows] = await connection.execute(
      'SELECT id, email, disabled FROM admin_accounts WHERE singleton_guard = 0 FOR UPDATE',
    );

    let result;
    if (rows.length === 0) {
      // No account exists — create it.
      await connection.execute(
        'INSERT INTO admin_accounts (singleton_guard, email, password_hash, disabled) VALUES (0, ?, ?, FALSE)',
        [email, passwordHash],
      );
      result = { created: true };
    } else {
      const existing = rows[0];
      if (existing.email === email) {
        // Matching email — idempotent no-op regardless of disabled state.
        result = { created: false, reason: 'exists' };
      } else {
        // Different account already exists — safe error, no details leaked.
        throw new Error('An administrator account already exists. Cannot create a second account.');
      }
    }

    await connection.commit();
    return result;
  } catch (err) {
    await connection.rollback().catch(() => {});
    throw err;
  } finally {
    connection.release();
  }
}
