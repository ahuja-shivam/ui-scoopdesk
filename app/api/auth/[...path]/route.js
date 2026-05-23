import '../../../../lib/supertokens/backend.js';
import { getAppDirRequestHandler } from 'supertokens-node/nextjs';
import { NextRequest } from 'next/server';

const handleCall = getAppDirRequestHandler(NextRequest);

export async function GET(req)    { return handleCall(req); }
export async function POST(req)   { return handleCall(req); }
export async function DELETE(req) { return handleCall(req); }
export async function PUT(req)    { return handleCall(req); }
export async function PATCH(req)  { return handleCall(req); }
