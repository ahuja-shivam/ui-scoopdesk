import '../../../lib/supertokens/backend.js';
import { withSession } from 'supertokens-node/nextjs';
import { getUserMetadata } from 'supertokens-node/recipe/usermetadata';
import { NextResponse } from 'next/server';
import { listIssues, createIssue } from '../../../lib/fibery';
import { notifyCriticalTicket } from '../../../lib/notify';
import { recordPortalIssue, getPortalIssueIdsForUser } from '../../../lib/db';

export async function GET(req) {
  return withSession(req, async (err, session) => {
    if (err) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    try {
      const { metadata } = await getUserMetadata(session.getUserId());
      // Superusers see all projects; regular users are scoped to their assigned project
      const projectFilter = metadata?.superuser ? null : (metadata?.fiberyClient ?? null);
      const issues = await listIssues(projectFilter);

      // Fibery has no concept of individual portal-user identity — every
      // portal-created task is attributed to the same integration account.
      // "Only mine" is resolved against our own mapping table instead. A
      // lookup hiccup here shouldn't take down a request whose Fibery-side
      // fetch already succeeded — fail closed (empty) and log it instead.
      const scope = new URL(req.url).searchParams.get('scope');
      if (scope === 'mine') {
        try {
          const ownIds = await getPortalIssueIdsForUser(session.getUserId());
          return NextResponse.json(issues.filter((i) => ownIds.has(i.fiberyId)));
        } catch (e) {
          console.error('[GET /api/issues] getPortalIssueIdsForUser failed:', e.message);
          return NextResponse.json([]);
        }
      }

      return NextResponse.json(issues);
    } catch (e) {
      console.error('[GET /api/issues]', e.message);
      return NextResponse.json({ error: e.message }, { status: 500 });
    }
  });
}

export async function POST(req) {
  return withSession(req, async (err, session) => {
    if (err) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    try {
      const { title, category, priority, description } = await req.json();
      if (!title?.trim()) return NextResponse.json({ error: 'title is required' }, { status: 400 });

      // Associate new issues with the user's project + client automatically
      const { metadata } = await getUserMetadata(session.getUserId());
      const userProject = metadata?.fiberyClient ?? null;
      const result = await createIssue({
        title,
        category,
        priority,
        description,
        projectName: userProject,
        clientName: userProject,
      });

      // Record who submitted this ticket so "My Issues" can filter to just
      // this user's own submissions later. Best-effort — a mapping-table
      // hiccup should never fail ticket creation, which already succeeded.
      try {
        await recordPortalIssue({ fiberyTaskId: result.fiberyId, userId: session.getUserId() });
      } catch (e) {
        console.error('[POST /api/issues] recordPortalIssue failed:', e.message);
      }

      // Alert Slack (via n8n) when a highest-severity ticket is logged.
      // Awaited but self-contained — a notification failure never fails creation.
      if (priority === 'Critical') {
        await notifyCriticalTicket({
          id: result.id,
          title,
          priority,
          project: userProject ?? category ?? 'General',
          url: `${process.env.NEXT_PUBLIC_APP_URL ?? ''}/issues/${result.id}`,
        });
      }

      return NextResponse.json(result, { status: 201 });
    } catch (e) {
      console.error('[POST /api/issues]', e.message);
      return NextResponse.json({ error: e.message }, { status: 500 });
    }
  });
}
