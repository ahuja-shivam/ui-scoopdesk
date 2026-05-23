import '../../../lib/supertokens/backend.js';
import { withSession } from 'supertokens-node/nextjs';
import { getUserMetadata } from 'supertokens-node/recipe/usermetadata';
import supertokens from 'supertokens-node';
import { NextResponse } from 'next/server';

export async function GET(req) {
  return withSession(req, async (err, session) => {
    if (err) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const userId = session.getUserId();
    const [user, { metadata }] = await Promise.all([
      supertokens.getUser(userId),
      getUserMetadata(userId),
    ]);

    return NextResponse.json({
      id:           userId,
      email:        user?.emails?.[0] ?? '',
      name:         metadata?.name         ?? '',
      firm:         metadata?.firm         ?? '',
      fiberyClient: metadata?.fiberyClient ?? null,
      superuser:    metadata?.superuser    ?? false,
    });
  });
}
