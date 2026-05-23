import '../../../lib/supertokens/backend.js';
import { withSession } from 'supertokens-node/nextjs';
import { getUserMetadata } from 'supertokens-node/recipe/usermetadata';
import { NextResponse } from 'next/server';
import { listIssues, createIssue } from '../../../lib/fibery';

export async function GET(req) {
  return withSession(req, async (err, session) => {
    if (err) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    try {
      const { metadata } = await getUserMetadata(session.getUserId());
      // Superusers see all clients; regular users are scoped to their assigned client
      const clientFilter = metadata?.superuser ? null : (metadata?.fiberyClient ?? null);
      const issues = await listIssues(clientFilter);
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

      // Associate new issues with the user's client automatically
      const { metadata } = await getUserMetadata(session.getUserId());
      const result = await createIssue({
        title,
        category: metadata?.fiberyClient ?? category,
        priority,
        description,
      });
      return NextResponse.json(result, { status: 201 });
    } catch (e) {
      console.error('[POST /api/issues]', e.message);
      return NextResponse.json({ error: e.message }, { status: 500 });
    }
  });
}
