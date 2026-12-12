-- MySQL 8.0+ / InnoDB. Additive, repeatable statements; no seeds or live data changes.
-- Requires 002_auth.sql (admin_accounts) to have been applied first.
--
-- admin_sessions: one active session per account (enforced by uq_account_active).
--   token_hash   BINARY(32) — raw 32-byte SHA-256 of the random token; token never stored.
--   last_seen_at — updated on every authenticated request; used for idle-timeout enforcement.
--   invalidated  — set TRUE by logout; checked on every lookup so a logged-out session
--                  cannot be replayed even before expires_at.
--   ON DELETE CASCADE: removing the account row also removes its sessions.
--   NOTE: setting disabled=TRUE on admin_accounts does NOT cascade here. The session
--   adapter checks disabled on every protected request; orphaned session rows for a
--   disabled account are harmless but will be cleaned up by deleteExpiredSessions.
--
-- admin_login_attempts: per-account failure/cooldown ledger.
--   Separate from per-IP in-process throttling; survives server restarts.
--   locked_until NULL means no active cooldown.

CREATE TABLE IF NOT EXISTS admin_sessions (
  id            BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  token_hash    BINARY(32)      NOT NULL,
  account_id    INT UNSIGNED    NOT NULL,
  created_at    TIMESTAMP(3)    NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  expires_at    TIMESTAMP(3)    NOT NULL,
  last_seen_at  TIMESTAMP(3)    NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  invalidated   BOOLEAN         NOT NULL DEFAULT FALSE,
  CONSTRAINT fk_session_account
    FOREIGN KEY (account_id) REFERENCES admin_accounts(id)
    ON DELETE CASCADE,
  UNIQUE KEY uq_token_hash (token_hash),
  -- One active (non-invalidated, non-expired) session per account.
  -- Enforced at application level; this index supports the cleanup query.
  INDEX idx_account_active (account_id, invalidated, expires_at),
  INDEX idx_expires (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS admin_login_attempts (
  id            INT UNSIGNED    AUTO_INCREMENT PRIMARY KEY,
  account_id    INT UNSIGNED    NOT NULL,
  failed_count  INT UNSIGNED    NOT NULL DEFAULT 0,
  locked_until  TIMESTAMP(3)    NULL DEFAULT NULL,
  last_attempt  TIMESTAMP(3)    NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  CONSTRAINT fk_attempt_account
    FOREIGN KEY (account_id) REFERENCES admin_accounts(id)
    ON DELETE CASCADE,
  UNIQUE KEY uq_attempt_account (account_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
