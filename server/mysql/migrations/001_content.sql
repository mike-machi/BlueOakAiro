-- MySQL 8.0+ / InnoDB. Additive, repeatable statements; no seeds or live data changes.
CREATE TABLE IF NOT EXISTS content_revisions (
 id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 workspace_revision INT UNSIGNED NOT NULL UNIQUE,
 action VARCHAR(32) NOT NULL,
 snapshot_json JSON NOT NULL,
 actor_id VARCHAR(160) NOT NULL,
 created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS content_state (
 id TINYINT UNSIGNED PRIMARY KEY,
 revision INT UNSIGNED NOT NULL DEFAULT 0,
 draft_revision_id INT UNSIGNED NULL,
 published_revision_id INT UNSIGNED NULL,
 import_sha256 CHAR(64) NULL,
 CONSTRAINT fk_state_draft FOREIGN KEY (draft_revision_id) REFERENCES content_revisions(id),
 CONSTRAINT fk_state_public FOREIGN KEY (published_revision_id) REFERENCES content_revisions(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS staff_categories (
 id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 legacy_key VARCHAR(160) COLLATE utf8mb4_bin NOT NULL UNIQUE,
 name VARCHAR(255) NOT NULL,
 description TEXT NULL,
 sort_order INT UNSIGNED NOT NULL,
 created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
 updated_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS staff_members (
 id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 legacy_key VARCHAR(160) COLLATE utf8mb4_bin NOT NULL UNIQUE,
 category_id INT UNSIGNED NOT NULL,
 name VARCHAR(255) NOT NULL,
 title VARCHAR(255) NOT NULL,
 bio MEDIUMTEXT NULL,
 email VARCHAR(254) NULL,
 image_reference TEXT NULL,
 credentials TEXT NULL,
 joined_year SMALLINT UNSIGNED NULL,
 phone_ext VARCHAR(32) NULL,
 sort_order INT UNSIGNED NOT NULL,
 status ENUM('draft','published','archived') NOT NULL,
 revision INT UNSIGNED NOT NULL,
 created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
 updated_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
 CONSTRAINT fk_staff_category FOREIGN KEY (category_id) REFERENCES staff_categories(id),
 INDEX idx_staff_order(category_id,sort_order,id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS announcements (
 id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 legacy_key VARCHAR(160) COLLATE utf8mb4_bin NOT NULL UNIQUE,
 title VARCHAR(255) NOT NULL,
 description MEDIUMTEXT NOT NULL,
 posting_date DATE NOT NULL,
 category ENUM('news','event','announcement','achievement') NOT NULL,
 link TEXT NULL,
 pinned BOOLEAN NOT NULL DEFAULT FALSE,
 status ENUM('draft','published','archived') NOT NULL,
 revision INT UNSIGNED NOT NULL,
 created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
 updated_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
 INDEX idx_news_public_order(pinned,posting_date,id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS committees (
 id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 legacy_key VARCHAR(160) COLLATE utf8mb4_bin NOT NULL UNIQUE,
 abbreviation VARCHAR(32) NOT NULL UNIQUE,
 name VARCHAR(255) NOT NULL,
 schedule TEXT NOT NULL,
 created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
 updated_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS meetings (
 id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 legacy_key VARCHAR(160) COLLATE utf8mb4_bin NOT NULL UNIQUE,
 committee_id INT UNSIGNED NOT NULL,
 meeting_date DATE NOT NULL,
 note TEXT NOT NULL,
 -- Application computes a SHA-256 identity over normalized committee/date/note.
 active_identity CHAR(64) NULL UNIQUE,
 status ENUM('draft','published','archived') NOT NULL,
 revision INT UNSIGNED NOT NULL,
 created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
 updated_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
 CONSTRAINT fk_meeting_committee FOREIGN KEY (committee_id) REFERENCES committees(id),
 INDEX idx_meeting_date(committee_id,meeting_date,id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS documents (
 id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 legacy_key VARCHAR(160) COLLATE utf8mb4_bin NOT NULL UNIQUE,
 meeting_id INT UNSIGNED NOT NULL,
 type ENUM('agenda','minutes','packet') NOT NULL,
 title VARCHAR(255) NOT NULL,
 packet_part INT UNSIGNED NULL,
 sort_order INT UNSIGNED NOT NULL,
 status ENUM('draft','published','archived') NOT NULL,
 current_version_id INT UNSIGNED NULL,
 revision INT UNSIGNED NOT NULL,
 created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
 updated_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
 CONSTRAINT fk_document_meeting FOREIGN KEY (meeting_id) REFERENCES meetings(id),
 INDEX idx_document_order(meeting_id,sort_order,id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS document_versions (
 id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 document_id INT UNSIGNED NOT NULL,
 version_number INT UNSIGNED NOT NULL,
 external_reference TEXT NOT NULL,
 original_filename VARCHAR(255) NULL,
 size_bytes BIGINT UNSIGNED NULL,
 content_type VARCHAR(100) NOT NULL DEFAULT 'application/pdf',
 verification_state ENUM('unverified','reviewed_existing_link','not_uploaded') NOT NULL DEFAULT 'unverified',
 uploaded_by VARCHAR(160) NOT NULL,
 created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
 UNIQUE KEY uq_document_version(document_id,version_number),
 CONSTRAINT fk_version_document FOREIGN KEY (document_id) REFERENCES documents(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS activity_log (
 id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 actor_id VARCHAR(160) NOT NULL,
 action VARCHAR(32) NOT NULL,
 entity_type VARCHAR(32) NOT NULL,
 entity_id VARCHAR(160) NOT NULL,
 revision INT UNSIGNED NOT NULL,
 summary_json JSON NOT NULL,
 created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
 INDEX idx_activity_revision(revision,id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
