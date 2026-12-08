import { readFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const directory = new URL('./migrations/', import.meta.url);
export async function migrationFiles() {
  return Promise.all((await readdir(directory)).filter(n => /^\d+_[a-z_]+\.sql$/.test(n)).sort().map(async name => ({name, sql: await readFile(new URL(name, directory), 'utf8')})));
}
/** DDL implicitly commits in MySQL. Every statement in the initial migration is repeatable.
 * The ledger is written ONLY after all statements succeed. Future migrations must preserve this property.
 */
export async function migrate(pool, files) {
  const connection = await pool.getConnection();
  let locked = false;
  const lockName = 'blueoak-schema-v1'; // GET_LOCK is scoped to server, conservative across databases.
  try {
    const [rows] = await connection.execute('SELECT GET_LOCK(?, 30) AS acquired', [lockName]);
    if (Number(rows[0]?.acquired) !== 1) throw new Error('Unable to acquire schema migration lock.');
    locked = true;
    await connection.query(`CREATE TABLE IF NOT EXISTS schema_migrations (name VARCHAR(160) PRIMARY KEY, sha256 CHAR(64) NOT NULL, applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP) ENGINE=InnoDB`);
    for (const file of files || await migrationFiles()) {
      const hash = createHash('sha256').update(file.sql).digest('hex');
      const [applied] = await connection.execute('SELECT sha256 FROM schema_migrations WHERE name = ?', [file.name]);
      if (applied.length) {
        if (applied[0].sha256 !== hash) throw new Error(`Applied migration checksum mismatch: ${file.name}`);
        continue;
      }
      // Only trusted, shipped SQL files enter this runner; never request bodies.
      const statements = file.sql.replace(/^\s*--.*$/gm, '').split(/;\s*(?:\n|$)/).map(s => s.trim()).filter(Boolean);
      for (const statement of statements) await connection.query(statement);
      await connection.execute('INSERT INTO schema_migrations (name,sha256) VALUES (?,?)', [file.name, hash]);
    }
    // Technical singleton, not sample/admin content. Safe to repeat under the lock.
    await connection.execute('INSERT IGNORE INTO content_state (id,revision) VALUES (1,0)');
  } finally {
    if (locked) await connection.execute('SELECT RELEASE_LOCK(?)', [lockName]).catch(() => {});
    connection.release();
  }
}
