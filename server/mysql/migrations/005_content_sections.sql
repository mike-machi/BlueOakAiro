-- Independent Staff and Announcements snapshots. No legacy records or pointers are changed.
CREATE TABLE IF NOT EXISTS content_section_revisions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  section VARCHAR(32) NOT NULL,
  workspace_revision BIGINT UNSIGNED NOT NULL,
  action VARCHAR(64) NOT NULL,
  snapshot_json LONGTEXT NOT NULL,
  actor_id VARCHAR(160) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY section_revision (section, workspace_revision)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS content_section_state (
  section VARCHAR(32) NOT NULL PRIMARY KEY,
  revision BIGINT UNSIGNED NOT NULL DEFAULT 0,
  draft_revision_id BIGINT UNSIGNED NULL,
  published_revision_id BIGINT UNSIGNED NULL
) ENGINE=InnoDB;

INSERT IGNORE INTO content_section_state (section,revision) VALUES ('staff',0),('announcements',0);
