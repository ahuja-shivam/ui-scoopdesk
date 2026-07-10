import '../../../../../../lib/supertokens/backend.js';
import { withSession } from 'supertokens-node/nextjs';
import { NextResponse } from 'next/server';
import { getAttachment, downloadFile } from '../../../../../../lib/fibery';

export async function GET(req, { params }) {
  return withSession(req, async (err) => {
    if (err) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    try {
      const { id, fileId } = await params;
      const file = await getAttachment(id, fileId);
      if (!file) return NextResponse.json({ error: 'Not found' }, { status: 404 });

      const upstream = await downloadFile(file.secret);
      return new NextResponse(upstream.body, {
        headers: {
          'Content-Type': file.contentType || 'application/octet-stream',
          'Content-Disposition': `inline; filename="${file.name}"`,
        },
      });
    } catch (e) {
      console.error('[GET /api/issues/[id]/attachments/[fileId]]', e.message);
      return NextResponse.json({ error: e.message }, { status: 500 });
    }
  });
}
