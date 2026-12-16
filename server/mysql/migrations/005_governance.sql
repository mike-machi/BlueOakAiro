-- Hosted lineage: follows 004_photo_assets.sql. Requires the existing activity_log.
-- PREPARATION ONLY. Applying this file requires separate database-operation approval.
-- Additive council-only ledger. Does not alter the original content or photo tables.
-- The sole seed is the empty technical state singleton. No roster or publication.
CREATE TABLE IF NOT EXISTS governance_revisions (
 id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 workspace_revision INT UNSIGNED NOT NULL UNIQUE,
 action VARCHAR(32) NOT NULL,
 snapshot_json JSON NOT NULL,
 actor_id VARCHAR(160) NOT NULL,
 created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS governance_state (
 id TINYINT UNSIGNED PRIMARY KEY,
 revision INT UNSIGNED NOT NULL DEFAULT 0,
 draft_revision_id INT UNSIGNED NULL,
 published_revision_id INT UNSIGNED NULL,
 import_sha256 CHAR(64) NULL,
 FOREIGN KEY (draft_revision_id) REFERENCES governance_revisions(id),
 FOREIGN KEY (published_revision_id) REFERENCES governance_revisions(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS governance_people (
 id VARCHAR(160) COLLATE utf8mb4_bin PRIMARY KEY,
 legacy_key VARCHAR(160) COLLATE utf8mb4_bin NOT NULL UNIQUE,
 record_json JSON NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
CREATE TABLE IF NOT EXISTS governance_positions (
 id VARCHAR(160) COLLATE utf8mb4_bin PRIMARY KEY,
 legacy_key VARCHAR(160) COLLATE utf8mb4_bin NOT NULL UNIQUE,
 committee_key ENUM('bocc','bofc','bopc') NOT NULL,
 record_json JSON NOT NULL,
 INDEX idx_governance_council(committee_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
CREATE TABLE IF NOT EXISTS governance_appointments (
 id VARCHAR(160) COLLATE utf8mb4_bin PRIMARY KEY,
 legacy_key VARCHAR(160) COLLATE utf8mb4_bin NOT NULL UNIQUE,
 person_id VARCHAR(160) COLLATE utf8mb4_bin NOT NULL,
 position_id VARCHAR(160) COLLATE utf8mb4_bin NOT NULL,
 record_json JSON NOT NULL,
 FOREIGN KEY (person_id) REFERENCES governance_people(id),
 FOREIGN KEY (position_id) REFERENCES governance_positions(id),
 INDEX idx_governance_person(person_id),
 INDEX idx_governance_position(position_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
INSERT IGNORE INTO governance_state (id) VALUES (1);
