import { NextResponse } from 'next/server';
import { createHash } from 'crypto';
import { findByTokenHash } from '../../../../lib/db.js';

export async function GET(req) {
  const token = new URL(req.url).searchParams.get('token');
  if (!token) return NextResponse.json({ valid: false }, { status: 400 });

  const tokenHash = createHash('sha256').update(token).digest('hex');
  const invite = await findByTokenHash(tokenHash);

  if (!invite || invite.accepted) {
    return NextResponse.json({ valid: false });
  }

  const isSuperuser = invite.fibery_client === '__superuser__';
  return NextResponse.json({
    valid:        true,
    email:        invite.email,
    nameHint:     invite.name_hint ?? '',
    firm:         invite.firm ?? '',
    fiberyClient: isSuperuser ? null : (invite.fibery_client ?? invite.firm ?? ''),
    superuser:    isSuperuser,
  });
}
