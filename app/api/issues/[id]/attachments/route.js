import '../../../../../lib/supertokens/backend.js';
import { withSession } from 'supertokens-node/nextjs';
import { NextResponse } from 'next/server';
import { uploadFile, attachFiles } from '../../../../../lib/fibery';

const MAX_FILE_SIZE = 25 * 1024 * 1024;

export async function POST(req, { params }) {
  return withSession(req, async (err) => {
    if (err) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    try {
      const { id } = await params; // fibery UUID of the task
      const form = await req.formData();
      const files = form.getAll('files').filter((f) => f instanceof File);
      if (!files.length) return NextResponse.json({ error: 'No files provided' }, { status: 400 });

      const oversized = files.find((f) => f.size > MAX_FILE_SIZE);
      if (oversized) return NextResponse.json({ error: `${oversized.name} exceeds 25 MB` }, { status: 400 });

      const uploaded = [];
      for (const file of files) {
        const buffer = Buffer.from(await file.arrayBuffer());
        uploaded.push(await uploadFile(buffer, file.name, file.type));
      }
      await attachFiles(id, uploaded.map((f) => f.fiberyId));

      return NextResponse.json({
        uploaded: uploaded.map((f) => ({ id: f.fiberyId, name: f.name, contentType: f.contentType, size: f.size })),
      }, { status: 201 });
    } catch (e) {
      console.error('[POST /api/issues/[id]/attachments]', e.message);
      return NextResponse.json({ error: e.message }, { status: 500 });
    }
  });
}
