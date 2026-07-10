import '../../../../../lib/supertokens/backend.js';
import { withSession } from 'supertokens-node/nextjs';
import { getUserMetadata } from 'supertokens-node/recipe/usermetadata';
import { NextResponse } from 'next/server';
import { addComment, uploadFile } from '../../../../../lib/fibery';

const MAX_FILE_SIZE = 25 * 1024 * 1024;

export async function POST(req, { params }) {
  return withSession(req, async (err, session) => {
    if (err) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    try {
      const { id } = await params; // fibery UUID of the task
      const form = await req.formData();
      const text = (form.get('text') ?? '').toString().trim();
      const files = form.getAll('files').filter((f) => f instanceof File);
      if (!text && !files.length) {
        return NextResponse.json({ error: 'text or files required' }, { status: 400 });
      }

      const oversized = files.find((f) => f.size > MAX_FILE_SIZE);
      if (oversized) return NextResponse.json({ error: `${oversized.name} exceeds 25 MB` }, { status: 400 });

      const uploaded = [];
      for (const file of files) {
        const buffer = Buffer.from(await file.arrayBuffer());
        uploaded.push(await uploadFile(buffer, file.name, file.type));
      }

      // Derive author name from verified session — never trust client-supplied name
      const userId = session.getUserId();
      const { metadata } = await getUserMetadata(userId);
      const authorName = metadata?.name || 'Portal User';

      const comment = await addComment(id, text, authorName, uploaded);
      return NextResponse.json(comment, { status: 201 });
    } catch (e) {
      console.error('[POST /api/issues/[id]/comments]', e.message);
      return NextResponse.json({ error: e.message }, { status: 500 });
    }
  });
}
