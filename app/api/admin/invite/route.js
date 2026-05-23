import { NextResponse } from 'next/server';
import { randomBytes, createHash } from 'crypto';
import { createInvite, getAllInvites } from '../../../../lib/db.js';
import { sendInviteEmail } from '../../../../lib/mailer.js';

function checkAdmin(req) {
  const secret = req.headers.get('x-admin-secret');
  return secret === process.env.ADMIN_SECRET;
}

export async function GET(req) {
  if (!checkAdmin(req)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  try {
    const invites = await getAllInvites().catch(() => []);

    let users = [];
    if (process.env.SUPERTOKENS_CONNECTION_URI) {
      try {
        await import('../../../../lib/supertokens/backend.js');
        const supertokens = (await import('supertokens-node')).default;
        const { getUserMetadata } = await import('supertokens-node/recipe/usermetadata');
        const usersPage = await supertokens.getUsersNewestFirst({ tenantId: 'public', limit: 500 });
        users = await Promise.all(
          usersPage.users.map(async (u) => {
            const { metadata } = await getUserMetadata(u.id).catch(() => ({ metadata: {} }));
            return {
              id:           u.id,
              email:        u.emails?.[0] ?? '',
              name:         metadata?.name ?? '',
              firm:         metadata?.firm ?? '',
              fiberyClient: metadata?.fiberyClient ?? null,
              superuser:    metadata?.superuser ?? false,
              joinedAt:     u.timeJoined,
            };
          }),
        );
      } catch (e) {
        console.warn('[admin/invite GET] SuperTokens unavailable:', e.message);
      }
    }

    return NextResponse.json({ invites, users });
  } catch (err) {
    console.error('[GET /api/admin/invite]', err.message);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req) {
  if (!checkAdmin(req)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  try {
    const { email, name, firm, fiberyClient, superuser } = await req.json();
    if (!email?.trim()) return NextResponse.json({ error: 'email is required' }, { status: 400 });

    const rawToken = randomBytes(32).toString('hex');
    const tokenHash = createHash('sha256').update(rawToken).digest('hex');

    await createInvite({
      email: email.trim().toLowerCase(),
      tokenHash,
      nameHint: name,
      firm,
      fiberyClient: superuser ? '__superuser__' : (fiberyClient ?? null),
    });

    const inviteUrl = `${process.env.NEXT_PUBLIC_APP_URL}/invite/${rawToken}`;
    await sendInviteEmail({ to: email.trim(), inviteUrl, firm });

    return NextResponse.json({ success: true, inviteUrl });
  } catch (err) {
    console.error('[POST /api/admin/invite]', err.message);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
