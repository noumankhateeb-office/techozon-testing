import { NextResponse } from 'next/server';

// const adminRoutes = ['/admin'];
// const staffRoutes = ['/staff'];
// const userRoutes = ['/user'];

export function middleware(request: any) {
  const { pathname } = request.nextUrl;

  // Defensive: safely get cookies
  const token = request.cookies.get('auth-token')?.value || null;
  const userRole = request.cookies.get('user-role')?.value || null;

  // Protect: not authenticated and not on auth page
  if (!token && !pathname.startsWith('/login')) {
    const loginUrl = new URL('/login', request.nextUrl.origin);
    return NextResponse.redirect(loginUrl);
  }

  // Role based protection
  if (token && userRole) {
    if (pathname.startsWith('/admin') && userRole !== 'admin') {
      return NextResponse.redirect(new URL('/unauthorized', request.nextUrl.origin));
    }
    if (pathname.startsWith('/staff') && userRole !== 'staff') {
      return NextResponse.redirect(new URL('/unauthorized', request.nextUrl.origin));
    }
    if (pathname.startsWith('/user') && userRole !== 'user') {
      return NextResponse.redirect(new URL('/unauthorized', request.nextUrl.origin));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};