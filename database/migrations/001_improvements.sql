-- =============================================================================
-- Safe Incremental Migration: 001_improvements.sql
-- Project: Online Election Voting System
--
-- IMPORTANT: Always back up your database before running migrations:
--   mysqldump -u root election_system > backup_before_001.sql
--
-- This script NEVER drops tables or deletes existing rows.
-- =============================================================================

USE election_system;

-- 1. Check for any duplicate voter_id rows BEFORE adding the UNIQUE constraint.
--    Expected result: 0 rows. If rows are returned, resolve manually first.
SELECT voter_id, COUNT(*) AS vote_count
FROM votes
GROUP BY voter_id
HAVING COUNT(*) > 1;

-- 2. Add missing UNIQUE constraint on votes.voter_id to enforce one-person-one-vote at DB level.
--    (Skip this line if an index on voter_id with UNIQUE already exists.)
ALTER TABLE votes
    ADD CONSTRAINT uq_votes_voter_id UNIQUE (voter_id);

-- 3. Additive election settings table (title, description, schedule, results visibility).
CREATE TABLE IF NOT EXISTS election_settings (
    id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(150) NOT NULL DEFAULT 'General Election',
    description TEXT NULL,
    start_at DATETIME NULL,
    end_at DATETIME NULL,
    results_published BOOLEAN NOT NULL DEFAULT TRUE,
    updated_by INT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (updated_by) REFERENCES admins(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. Additive non-sensitive activity log table (never records ballot choices).
CREATE TABLE IF NOT EXISTS activity_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    actor_type ENUM('admin', 'voter', 'system') NOT NULL DEFAULT 'system',
    actor_id INT NULL,
    action VARCHAR(80) NOT NULL,
    entity_type VARCHAR(50) NULL,
    entity_id INT NULL,
    details VARCHAR(255) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_activity_created_at (created_at),
    INDEX idx_activity_action (action)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 5. Recommended manual review (optional):
--    Change votes foreign keys from ON DELETE CASCADE to ON DELETE RESTRICT
--    so deleting a party or voter can never silently erase recorded ballots.
--    First inspect your existing constraint names via:
--      SHOW CREATE TABLE votes;
--    Then replace <fk_party> / <fk_voter> below:
--      ALTER TABLE votes DROP FOREIGN KEY <fk_party>, DROP FOREIGN KEY <fk_voter>;
--      ALTER TABLE votes
--        ADD CONSTRAINT fk_votes_party FOREIGN KEY (party_id) REFERENCES parties(id) ON DELETE RESTRICT,
--        ADD CONSTRAINT fk_votes_voter FOREIGN KEY (voter_id) REFERENCES voters(id) ON DELETE RESTRICT;
