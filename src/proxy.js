import { NextResponse } from 'next/server';
import { SESSION_COOKIE, verifySession } from '@/lib/session-token';
import { countRedirectHit, normalizePath, redirectState } from '@/lib/redirects';

// Runs before every page request.
//   /admin/*        visitors without a valid session are sent to the login page
//   everything else 301 / 302 redirects from Admin → SEO → Technical SEO, and the optional http → https rule

const LOCAL_HOST = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i;

async function guardAdmin(request) {
  const { pathname, search } = request.nextUrl;
  const session = await verifySession(request.cookies.get(SESSION_COOKIE)?.value);

  if (pathname === '/admin/login') {
    return session ? NextResponse.redirect(new URL('/admin', request.url)) : NextResponse.next();
  }
  if (!session) {
    const login = new URL('/admin/login', request.url);
    if (pathname !== '/admin') login.searchParams.set('next', `${pathname}${search}`);
    return NextResponse.redirect(login);
  }
  return NextResponse.next();
}

export async function proxy(request) {
  const { pathname, search } = request.nextUrl;
  if (pathname === '/admin' || pathname.startsWith('/admin/')) return guardAdmin(request);

  const state = await redirectState();

  // Only acts when the visitor arrived over plain http, and never on your own computer (localhost has no SSL certificate).
  if (state.forceHttps && request.headers.get('x-forwarded-proto') === 'http') {
    const host = request.headers.get('x-forwarded-host') || request.headers.get('host') || '';
    if (host && !LOCAL_HOST.test(host)) return NextResponse.redirect(`https://${host}${pathname}${search}`, 301);
  }

  const rule = state.map.get(normalizePath(pathname));
  if (rule) {
    const target = new URL(rule.to, request.url);
    if (!target.search && search) target.search = search; // keep ?utm_… and other query strings
    countRedirectHit(rule);
    return NextResponse.redirect(target, rule.type === 302 ? 302 : 301);
  }

  return NextResponse.next();
}

export const config = {
  // Everything except API routes, Next.js assets and the files below.
  matcher: ['/((?!api/|_next/|favicon.ico|icon.svg|robots.txt|sitemap.xml).*)'],
};