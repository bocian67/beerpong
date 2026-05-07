import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { decode } from 'next-auth/jwt';

export default async function middleware(req: NextRequest): Promise<NextResponse> {
     // Admin auth check
  if (req.nextUrl.pathname.startsWith('/admin')) {
      const sessionToken =
        req.cookies.get('next-auth.session-token')?.value ??
        req.cookies.get('__Secure-next-auth.session-token')?.value;

      if (!sessionToken) {
        const signIn = new URL('/api/auth/signin', req.url);
        signIn.searchParams.set('callbackUrl', req.nextUrl.pathname);
        return NextResponse.redirect(signIn);
       }

      try {
        const token = await decode({
          token: sessionToken,
          secret: process.env.NEXTAUTH_SECRET!,
         });

        const roles = (token?.roles as string[]) ?? [];
        if (!roles.includes('beerpong-admin')) {
          return NextResponse.redirect(new URL('/403', req.url));
         }
       } catch {
        const signIn = new URL('/api/auth/signin', req.url);
        signIn.searchParams.set('callbackUrl', req.nextUrl.pathname);
        return NextResponse.redirect(signIn);
       }
     }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*'],
};
