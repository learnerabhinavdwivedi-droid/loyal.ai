import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';
import { NextResponse, type NextRequest } from 'next/server';

const isProtected = createRouteMatcher([
  '/dashboard/(.*)',
  '/auth-redirect',
  '/onboarding',
]);

const isFirmRoute = createRouteMatcher(['/dashboard/firm(.*)', '/dashboard/firm']);

export default clerkMiddleware(async (auth, req) => {
  if (isProtected(req)) {
    // 1. Force protection using Clerk's native redirect (no manual URL construction loops)
    await auth.protect();

    // 2. We now safely extract user state
    const { orgId, orgRole } = await auth();
    const url = req.nextUrl;

    // 3. Routing Layer
    if (url.pathname === '/auth-redirect') {
      if (orgId && (orgRole === 'org:admin' || orgRole === 'org:member')) {
        const dest = orgRole === 'org:admin' ? '/dashboard/firm' : '/dashboard/user';
        return NextResponse.redirect(new URL(dest, req.url));
      }
      return NextResponse.redirect(new URL('/dashboard/user', req.url));
    }

    if (isFirmRoute(req) && orgRole !== 'org:admin') {
      return NextResponse.redirect(new URL('/dashboard/user', req.url));
    }
  }
});

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
};
