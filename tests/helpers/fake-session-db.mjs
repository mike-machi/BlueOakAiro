/**
 * In-memory fake for session and login-attempt tables.
 * Implements the same query protocol used by session-repository.mjs.
 * Does NOT parse general SQL; only the exact queries issued by the repository are handled.
 */

export function fakeSessionPool({ accountRows = [] } = {}) {
  // Tables
  const sessions = [];
  const attempts = [];
  let sessionIdSeq = 1;
  let attemptIdSeq = 1;

  const pool = {
    _sessions: sessions,
    _attempts: attempts,
    released: 0,
    commits: 0,
    rollbacks: 0,
    closed: false,
    async end() { pool.closed = true; },

    async execute(sql, params = []) {
      if (sql.startsWith('SELECT id FROM admin_account_guard')) return [[{id:1}],[]];
      if (sql.includes('JOIN admin_account_profiles')) {
        let rows=accountRows;
        if(sql.includes('LOWER(TRIM(a.email))'))rows=rows.filter(a=>a.email.trim().toLowerCase()===params[0]);
        else if(sql.includes('WHERE a.id = ?'))rows=rows.filter(a=>Number(a.id)===Number(params[0]));
        return [rows.map(a=>({display_name:'Website owner',access_role:'owner',activated:true,...a})),[]];
      }
      // admin_accounts lookup (used by auth-service)
      if (sql.includes('FROM admin_accounts WHERE singleton_guard')) {
        return [accountRows.map(r => ({ ...r })), []];
      }
      if (sql.includes('FROM admin_accounts WHERE id')) {
        const id = params[0];
        return [accountRows.filter(r => r.id === id).map(r => ({ ...r })), []];
      }

      // admin_sessions SELECT by token_hash
      if (sql.startsWith('SELECT id, account_id, expires_at, last_seen_at, invalidated FROM admin_sessions')) {
        const hash = params[0]; // Buffer
        const row = sessions.find(s => s.token_hash.equals(hash));
        return [row ? [{ ...row }] : [], []];
      }
      // UPDATE last_seen_at
      if (sql.startsWith('UPDATE admin_sessions SET last_seen_at')) {
        const nowStr = params[0], id = params[1];
        const s = sessions.find(s => s.id === id);
        if (s) s.last_seen_at = nowStr;
        return [{ affectedRows: s ? 1 : 0 }, []];
      }
      // UPDATE invalidated by token_hash
      if (sql.startsWith('UPDATE admin_sessions SET invalidated = TRUE WHERE token_hash')) {
        const hash = params[0];
        const s = sessions.find(s => s.token_hash.equals(hash));
        if (s) s.invalidated = true;
        return [{ affectedRows: s ? 1 : 0 }, []];
      }
      // UPDATE invalidated by account_id (one-session-per-account)
      if (sql.startsWith('UPDATE admin_sessions SET invalidated = TRUE WHERE account_id')) {
        const accountId = params[0];
        let count = 0;
        sessions.forEach(s => { if (s.account_id === accountId && !s.invalidated) { s.invalidated = true; count++; } });
        return [{ affectedRows: count }, []];
      }
      // INSERT session
      if (sql.startsWith('INSERT INTO admin_sessions')) {
        const [hash, accountId, expiresAt, lastSeen] = params;
        const row = { id: sessionIdSeq++, token_hash: Buffer.from(hash), account_id: accountId, expires_at: expiresAt, last_seen_at: lastSeen, invalidated: false };
        sessions.push(row);
        return [{ insertId: row.id }, []];
      }
      // DELETE expired/invalidated
      if (sql.startsWith('DELETE FROM admin_sessions')) {
        const before = sessions.length;
        const now = new Date();
        for (let i = sessions.length - 1; i >= 0; i--) {
          if (sessions[i].invalidated || new Date(sessions[i].expires_at) < now) sessions.splice(i, 1);
        }
        return [{ affectedRows: before - sessions.length }, []];
      }

      // admin_login_attempts SELECT
      if (sql.startsWith('SELECT locked_until FROM admin_login_attempts')) {
        const accountId = params[0];
        const row = attempts.find(a => a.account_id === accountId);
        return [row ? [{ locked_until: row.locked_until }] : [], []];
      }
      // INSERT ... ON DUPLICATE KEY UPDATE (recordFailedAttempt)
      if (sql.startsWith('INSERT INTO admin_login_attempts')) {
        const [accountId, nowStr, maxFailures, lockStr] = params;
        let row = attempts.find(a => a.account_id === accountId);
        if (!row) {
          row = { id: attemptIdSeq++, account_id: accountId, failed_count: 0, locked_until: null, last_attempt: nowStr };
          attempts.push(row);
        }
        row.failed_count++;
        row.last_attempt = nowStr;
        if (row.failed_count >= maxFailures) row.locked_until = lockStr;
        return [{ insertId: row.id, affectedRows: 1 }, []];
      }
      // UPDATE clear attempts
      if (sql.startsWith('UPDATE admin_login_attempts SET failed_count = 0')) {
        const accountId = params[0];
        const row = attempts.find(a => a.account_id === accountId);
        if (row) { row.failed_count = 0; row.locked_until = null; }
        return [{ affectedRows: row ? 1 : 0 }, []];
      }

      throw new Error('fakeSessionPool: unhandled SQL: ' + sql);
    },

    async getConnection() {
      let working = null;
      let unlock = null;
      return {
        async beginTransaction() {
          working = { sessions: sessions.map(s => ({ ...s, token_hash: Buffer.from(s.token_hash) })), attempts: [...attempts.map(a => ({ ...a }))] };
        },
        async commit() {
          if (working) {
            sessions.length = 0; sessions.push(...working.sessions);
            attempts.length = 0; attempts.push(...working.attempts);
            working = null; pool.commits++;
          }
          if (unlock) { unlock(); unlock = null; }
        },
        async rollback() {
          working = null; pool.rollbacks++;
          if (unlock) { unlock(); unlock = null; }
        },
        release() { pool.released++; },
        async execute(sql, params = []) {
          // Delegate to pool.execute but operate on working copy if in transaction.
          if (working) {
            // Temporarily swap in working data.
            const savedSessions = [...sessions];
            const savedAttempts = [...attempts];
            sessions.length = 0; sessions.push(...working.sessions);
            attempts.length = 0; attempts.push(...working.attempts);
            try {
              const result = await pool.execute(sql, params);
              // Capture mutations back into working.
              working.sessions = sessions.map(s => ({ ...s, token_hash: Buffer.from(s.token_hash) }));
              working.attempts = attempts.map(a => ({ ...a }));
              return result;
            } finally {
              sessions.length = 0; sessions.push(...savedSessions);
              attempts.length = 0; attempts.push(...savedAttempts);
            }
          }
          return pool.execute(sql, params);
        },
      };
    },
  };
  return pool;
}
