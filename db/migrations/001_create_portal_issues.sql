-- Maps a Fibery task to the portal user who created it.
--
-- Fibery has no concept of individual portal-user identity — every task
-- created through ScoopDesk's API integration is attributed to the same
-- Fibery account (whoever owns FIBERY_API_KEY), regardless of which real
-- person was logged into the portal. This table is what lets "My Issues"
-- filter down to a specific portal user's own submissions.
--
-- Run once in the Supabase SQL editor (or via psql against your project).

CREATE TABLE IF NOT EXISTS portal_issues (
  fibery_task_id     TEXT PRIMARY KEY,
  created_by_user_id TEXT NOT NULL,
  created_at         BIGINT NOT NULL
);

CREATE INDEX IF NOT EXISTS portal_issues_created_by_idx
  ON portal_issues (created_by_user_id);
