import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const PUBLIC_PATHS = ['/', '/login'];

export function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  // Allow public paths and Next internals
  if (
    PUBLIC_PATHS.includes(pathname) ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/public') ||
    pathname.match(/\.(png|jpg|jpeg|gif|svg|ico|webp|css|js|map)$/)
  ) {
    return NextResponse.next();
  }

  // Check for session cookie
  const token = req.cookies.get('session')?.value;
  if (!token) {
    const url = req.nextUrl.clone();
    url.pathname = '/login';
    // Preserve intended destination for post-login redirect
    url.search = search ? `${search}&next=${encodeURIComponent(pathname)}` : `?next=${encodeURIComponent(pathname)}`;
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Protect everything except the explicitly public stuff above
    '/((?!_next|api|public).*)',
  ],
};
