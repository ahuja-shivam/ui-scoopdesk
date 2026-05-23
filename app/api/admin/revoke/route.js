import '../../../../lib/supertokens/backend.js';
import { NextResponse } from 'next/server';
import supertokens from 'supertokens-node';
import { deleteInviteByEmail } from '../../../../lib/db.js';

function checkAdmin(req) {
  return req.headers.get('x-admin-secret') === process.env.ADMIN_SECRET;
}

export async function POST(req) {
  if (!checkAdmin(req)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  try {
    const { userId, email } = await req.json();
    if (!userId) return NextResponse.json({ error: 'userId is required' }, { status: 400 });

    await supertokens.deleteUser(userId);
    if (email) await deleteInviteByEmail(email);

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[POST /api/admin/revoke]', err.message);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
