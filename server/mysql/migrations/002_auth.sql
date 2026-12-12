-- MySQL 8.0+ / InnoDB. Additive, repeatable statements; no seeds or live data changes.
-- One row maximum: enforced by the singleton_guard CHECK + UNIQUE constraints.
-- Passwords are stored as scrypt hashes only; plaintext is never written here.
CREATE TABLE IF NOT EXISTS admin_accounts (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  singleton_guard TINYINT UNSIGNED NOT NULL DEFAULT 0,
  email VARCHAR(254) NOT NULL,
  password_hash VARCHAR(512) NOT NULL,
  disabled BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  CONSTRAINT uq_admin_singleton CHECK (singleton_guard = 0),
  CONSTRAINT uq_admin_singleton_guard UNIQUE (singleton_guard)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
