import { NextResponse } from 'next/server';

/**
 * Lightweight middleware: checks for the SuperTokens access token cookie.
 * Real cryptographic verification happens inside each API route via withSession().
 * This guard prevents unauthenticated users from loading portal pages at all.
 */
export function middleware(request) {
  const { pathname } = request.nextUrl;

  // Admin area is protected separately (x-admin-secret header, not ST session)
  if (pathname.startsWith('/admin')) return NextResponse.next();

  // Public paths — always allowed
  const isPublic =
    pathname === '/' ||
    pathname.startsWith('/auth') ||
    pathname.startsWith('/invite') ||
    pathname.startsWith('/api/auth') ||
    pathname.startsWith('/api/invite') ||
    pathname.startsWith('/api/admin') ||  // protected by ADMIN_SECRET, not session
    pathname === '/favicon.ico' ||
    pathname.startsWith('/_next');

  if (isPublic) return NextResponse.next();

  // Everything else requires a session
  const token = request.cookies.get('sAccessToken');
  if (!token) {
    // API routes — return 401 so client-side fetch() gets JSON, not an HTML redirect
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const url = request.nextUrl.clone();
    url.pathname = '/auth';
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
