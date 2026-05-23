import '../../../../lib/supertokens/backend.js';
import { NextResponse } from 'next/server';
import { createHash } from 'crypto';
import { signUp } from 'supertokens-node/recipe/emailpassword';
import { updateUserMetadata } from 'supertokens-node/recipe/usermetadata';
import { findByTokenHash, markAccepted } from '../../../../lib/db.js';

export async function POST(req) {
  try {
    const { token, name, firm, fiberyClient, superuser, password } = await req.json();

    if (!token || !name?.trim() || !password) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Verify token
    const tokenHash = createHash('sha256').update(token).digest('hex');
    const invite = await findByTokenHash(tokenHash);

    if (!invite || invite.accepted) {
      return NextResponse.json({ error: 'Invalid or already used invite link' }, { status: 400 });
    }

    // Create SuperTokens user directly via SDK (bypasses the disabled HTTP signup endpoint)
    const result = await signUp('public', invite.email, password);

    if (result.status === 'EMAIL_ALREADY_EXISTS_ERROR') {
      return NextResponse.json({ error: 'An account with this email already exists. Please sign in.' }, { status: 409 });
    }
    if (result.status !== 'OK') {
      return NextResponse.json({ error: 'Failed to create account' }, { status: 500 });
    }

    const userId = result.user.id;

    // Store name + firm + client affiliation as user metadata
    const isSuperuser = superuser === true || invite.fibery_client === '__superuser__';
    const resolvedClient = isSuperuser ? null : (fiberyClient ?? invite.fibery_client ?? invite.firm ?? '').trim() || null;
    await updateUserMetadata(userId, {
      name:         name.trim(),
      firm:         (firm ?? invite.firm ?? '').trim(),
      fiberyClient: resolvedClient,
      superuser:    isSuperuser,
    });

    // Mark invite as used
    await markAccepted(invite.id);

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[POST /api/invite/accept]', err.message);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
