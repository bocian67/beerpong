import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { decode } from "next-auth/jwt";
import { signOut } from "next-auth/react";

export async function proxy(req: NextRequest) {
  if (!req.nextUrl.pathname.startsWith("/admin")) return NextResponse.next();

  // Read session cookie directly from the request (edge-runtime safe)
  const sessionToken =
    req.cookies.get("next-auth.session-token")?.value ??
    req.cookies.get("__Secure-next-auth.session-token")?.value;

  if (!sessionToken) {
    const signIn = new URL("/api/auth/signin", req.url);
    signIn.searchParams.set("callbackUrl", req.nextUrl.pathname);
    return NextResponse.redirect(signIn);
  }

  try {
    const token = await decode({
      token: sessionToken,
      secret: process.env.NEXTAUTH_SECRET!,
    });

    const roles = (token?.roles as string[]) ?? [];
    if (!roles.includes("beerpong-admin")) {
      //return NextResponse.redirect(new URL("/403", req.url));
      // throw new Error("403 Forbidden");
      signOut({ callbackUrl: "/" });
    }

    return NextResponse.next();
  } catch {
    // Token invalid or expired — send to sign-in
    const signIn = new URL("/api/auth/signin", req.url);
    signIn.searchParams.set("callbackUrl", req.nextUrl.pathname);
    return NextResponse.redirect(signIn);
  }
}

export const config = { matcher: ["/admin/:path*"] };
