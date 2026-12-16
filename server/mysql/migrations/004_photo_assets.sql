-- Hosted lineage: follows 001_content.sql, 002_auth.sql and 003_sessions.sql.
-- PREPARATION ONLY. Applying this file requires separate database-operation approval.
-- Immutable, database-backed photos. No files, accounts or content are seeded.
-- Image data is deliberately separate from content revisions and roster metadata.
CREATE TABLE IF NOT EXISTS photo_assets (
 id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
 content_type VARCHAR(32) NOT NULL,
 data_url MEDIUMTEXT NOT NULL,
 size_bytes INT UNSIGNED NOT NULL,
 width SMALLINT UNSIGNED NOT NULL,
 height SMALLINT UNSIGNED NOT NULL,
 sha256 CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
 uploaded_by VARCHAR(160) NOT NULL,
 created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
 INDEX idx_photo_created(created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
