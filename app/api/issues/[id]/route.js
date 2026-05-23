import '../../../../lib/supertokens/backend.js';
import { withSession } from 'supertokens-node/nextjs';
import { getUserMetadata } from 'supertokens-node/recipe/usermetadata';
import { NextResponse } from 'next/server';
import { getIssue, updateIssue } from '../../../../lib/fibery';

export async function GET(req, { params }) {
  return withSession(req, async (err) => {
    if (err) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    try {
      const { id } = await params;
      const publicId = id.startsWith('SCP-') ? id.slice(4) : id;
      const issue = await getIssue(publicId);
      if (!issue) return NextResponse.json({ error: 'Not found' }, { status: 404 });
      return NextResponse.json(issue);
    } catch (e) {
      console.error('[GET /api/issues/[id]]', e.message);
      return NextResponse.json({ error: e.message }, { status: 500 });
    }
  });
}

export async function PATCH(req, { params }) {
  return withSession(req, async (err, session) => {
    if (err) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    try {
      const { id } = await params;
      const publicId = id.startsWith('SCP-') ? id.slice(4) : id;

      const issue = await getIssue(publicId);
      if (!issue) return NextResponse.json({ error: 'Not found' }, { status: 404 });

      if (issue.status !== 'Open' || issue.agent !== 'Unassigned') {
        return NextResponse.json({ error: 'Issue can only be edited when Open and unassigned' }, { status: 403 });
      }

      // Verify client access
      const { metadata } = await getUserMetadata(session.getUserId());
      if (!metadata?.superuser && metadata?.fiberyClient && issue.client !== metadata.fiberyClient) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }

      const { priority, description } = await req.json();
      await updateIssue(issue.fiberyId, { priority, description });

      return NextResponse.json({ success: true });
    } catch (e) {
      console.error('[PATCH /api/issues/[id]]', e.message);
      return NextResponse.json({ error: e.message }, { status: 500 });
    }
  });
}
