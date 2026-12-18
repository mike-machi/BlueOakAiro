-- Replacement release for BlueOakAiro baseline 0d903676 ONLY.
-- MySQL 8.0+: repeatable after partial failure; earlier migrations stay byte-identical.
-- UNIQUE allows multiple NULLs; CHECK(singleton_guard=0) accepts NULL (UNKNOWN).
-- Preserve the original singleton's guard=0, ID, credentials and session foreign keys.
ALTER TABLE admin_accounts MODIFY singleton_guard TINYINT UNSIGNED NULL DEFAULT NULL;
CREATE TABLE IF NOT EXISTS admin_account_profiles (
  account_id INT UNSIGNED PRIMARY KEY,
  display_name VARCHAR(160) NOT NULL,
  access_role ENUM('owner','admin') NOT NULL,
  activated BOOLEAN NOT NULL DEFAULT FALSE,
  CONSTRAINT fk_profile_account FOREIGN KEY (account_id) REFERENCES admin_accounts(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS admin_account_guard (
  id TINYINT UNSIGNED PRIMARY KEY
) ENGINE=InnoDB;
INSERT IGNORE INTO admin_account_guard (id) VALUES (1);
INSERT IGNORE INTO admin_account_profiles (account_id,display_name,access_role,activated)
  SELECT id,'Website owner','owner',TRUE FROM admin_accounts WHERE singleton_guard = 0;
CREATE TABLE IF NOT EXISTS admin_account_tokens (
  token_hash BINARY(32) PRIMARY KEY,
  account_id INT UNSIGNED NOT NULL,
  purpose ENUM('invite','reset') NOT NULL,
  expires_ms BIGINT UNSIGNED NOT NULL,
  CONSTRAINT fk_setup_account FOREIGN KEY (account_id) REFERENCES admin_accounts(id),
  INDEX idx_setup_account (account_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS admin_account_audit (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  at_ms BIGINT UNSIGNED NOT NULL,
  actor_id VARCHAR(160) NOT NULL,
  action VARCHAR(64) NOT NULL,
  target_id VARCHAR(160) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
