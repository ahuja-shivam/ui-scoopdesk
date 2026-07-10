/**
 * Supabase client for invite storage.
 * Server-only — never import from a 'use client' component.
 *
 * Run this SQL once in your Supabase dashboard (SQL editor):
 *
 *   CREATE TABLE invites (
 *     id             BIGSERIAL PRIMARY KEY,
 *     email          TEXT NOT NULL UNIQUE,
 *     token_hash     TEXT NOT NULL,
 *     name_hint      TEXT,
 *     firm           TEXT,
 *     fibery_client  TEXT,
 *     invited_by     TEXT NOT NULL DEFAULT 'admin',
 *     invited_at     BIGINT NOT NULL,
 *     accepted       BOOLEAN DEFAULT FALSE,
 *     accepted_at    BIGINT
 *   );
 */

import { createClient } from '@supabase/supabase-js';

function sb() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error('Supabase env vars (NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY) are not set');
  }
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { persistSession: false } },
  );
}

export async function createInvite({ email, tokenHash, nameHint, firm, fiberyClient }) {
  const { error } = await sb().from('invites').upsert(
    { email, token_hash: tokenHash, name_hint: nameHint ?? null, firm: firm ?? null,
      fibery_client: fiberyClient ?? null,
      invited_by: 'admin', invited_at: Date.now(), accepted: false, accepted_at: null },
    { onConflict: 'email' },
  );
  if (error) throw new Error(error.message);
}

export async function findByTokenHash(tokenHash) {
  const { data } = await sb().from('invites').select('*').eq('token_hash', tokenHash).maybeSingle();
  return data ?? null;
}

export async function markAccepted(id) {
  await sb().from('invites').update({ accepted: true, accepted_at: Date.now() }).eq('id', id);
}

export async function getAllInvites() {
  const { data } = await sb().from('invites').select('*').order('invited_at', { ascending: false });
  return data ?? [];
}

export async function deleteInviteByEmail(email) {
  await sb().from('invites').delete().eq('email', email);
}

/**
 * Maps a Fibery task to the portal user who created it — see
 * db/migrations/001_create_portal_issues.sql for the schema and why this
 * table exists (Fibery has no concept of individual portal-user identity).
 */
export async function recordPortalIssue({ fiberyTaskId, userId }) {
  const { error } = await sb().from('portal_issues').insert({
    fibery_task_id: fiberyTaskId,
    created_by_user_id: userId,
    created_at: Date.now(),
  });
  if (error) throw new Error(error.message);
}

/** Fibery task ids created via the portal by this specific user. */
export async function getPortalIssueIdsForUser(userId) {
  const { data, error } = await sb()
    .from('portal_issues')
    .select('fibery_task_id')
    .eq('created_by_user_id', userId);
  if (error) throw new Error(error.message);
  return new Set((data ?? []).map((r) => r.fibery_task_id));
}
