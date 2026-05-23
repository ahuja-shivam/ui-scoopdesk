import '../../../../../lib/supertokens/backend.js';
import { withSession } from 'supertokens-node/nextjs';
import { getUserMetadata } from 'supertokens-node/recipe/usermetadata';
import { NextResponse } from 'next/server';
import { addComment } from '../../../../../lib/fibery';

export async function POST(req, { params }) {
  return withSession(req, async (err, session) => {
    if (err) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    try {
      const { id } = await params; // fibery UUID of the task
      const { text } = await req.json();
      if (!text?.trim()) return NextResponse.json({ error: 'text is required' }, { status: 400 });

      // Derive author name from verified session — never trust client-supplied name
      const userId = session.getUserId();
      const { metadata } = await getUserMetadata(userId);
      const authorName = metadata?.name || 'Portal User';

      const comment = await addComment(id, text.trim(), authorName);
      return NextResponse.json(comment, { status: 201 });
    } catch (e) {
      console.error('[POST /api/issues/[id]/comments]', e.message);
      return NextResponse.json({ error: e.message }, { status: 500 });
    }
  });
}
