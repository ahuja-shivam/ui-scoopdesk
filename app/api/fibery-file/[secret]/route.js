import '../../../../lib/supertokens/backend.js';
import { withSession } from 'supertokens-node/nextjs';
import { NextResponse } from 'next/server';
import { downloadFile } from '../../../../lib/fibery';

// Streams a Fibery-stored file by its storage secret. Comment bodies embed
// images/links pointing at Fibery's own /api/files/{secret} (so they render
// natively in Fibery's UI); getIssue rewrites that host to this proxy so the
// portal browser — which has no Fibery API token — can load them too.
export async function GET(req, { params }) {
  return withSession(req, async (err) => {
    if (err) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    try {
      const { secret } = await params;
      const upstream = await downloadFile(secret);
      return new NextResponse(upstream.body, {
        headers: {
          'Content-Type': upstream.headers.get('content-type') || 'application/octet-stream',
          'Cache-Control': 'private, max-age=3600',
        },
      });
    } catch (e) {
      console.error('[GET /api/fibery-file/[secret]]', e.message);
      return NextResponse.json({ error: e.message }, { status: 500 });
    }
  });
}
