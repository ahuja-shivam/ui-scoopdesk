import '../../../../lib/supertokens/backend.js';
import { NextResponse } from 'next/server';
import { updateUserMetadata, getUserMetadata } from 'supertokens-node/recipe/usermetadata';

function checkAdmin(req) {
  return req.headers.get('x-admin-secret') === process.env.ADMIN_SECRET;
}

export async function POST(req) {
  if (!checkAdmin(req)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  try {
    const { userId, fiberyClient, superuser } = await req.json();
    if (!userId) return NextResponse.json({ error: 'userId is required' }, { status: 400 });

    const { metadata } = await getUserMetadata(userId);
    const isSuperuser = superuser ?? metadata?.superuser ?? false;

    await updateUserMetadata(userId, {
      ...metadata,
      fiberyClient: isSuperuser ? null : (fiberyClient ?? metadata?.fiberyClient ?? null),
      superuser: isSuperuser,
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[POST /api/admin/update-user]', err.message);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
