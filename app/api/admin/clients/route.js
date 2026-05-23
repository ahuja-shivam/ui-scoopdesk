import { NextResponse } from 'next/server';
import { listClients } from '../../../../lib/fibery';

export async function GET(req) {
  if (req.headers.get('x-admin-secret') !== process.env.ADMIN_SECRET) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  try {
    const clients = await listClients();
    return NextResponse.json(clients);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
