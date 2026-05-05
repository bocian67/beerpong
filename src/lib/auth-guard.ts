import { cookies } from "next/headers";
import { decode } from "next-auth/jwt";
import { redirect } from "next/navigation";

/**
 * Redirects to /403 if the current request does not have a valid session with
 * the beerpong-admin role. Reads the JWT directly from the session cookie so
 * it works reliably in Next.js App Router server actions (Node.js runtime).
 *
 * Call this as the first line of every server action.
 */
export async function requireAdmin(): Promise<void> {
  const cookieStore = await cookies();

  const sessionToken =
    cookieStore.get("next-auth.session-token")?.value ??
    cookieStore.get("__Secure-next-auth.session-token")?.value;

  if (!sessionToken) {
    redirect("/403");
  }

  try {
    const token = await decode({
      token: sessionToken,
      secret: process.env.NEXTAUTH_SECRET!,
    });
    console.log(token);
    const roles = ((token as any)?.roles as string[]) ?? [];
    if (!roles.includes("beerpong-admin")) {
      redirect("/403");
    }
  } catch {
    redirect("/403");
  }
}
