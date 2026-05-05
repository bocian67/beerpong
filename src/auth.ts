import type { NextAuthOptions } from "next-auth";
import KeycloakProvider from "next-auth/providers/keycloak";

export const authOptions: NextAuthOptions = {
  providers: [
    KeycloakProvider({
      clientId: process.env.AUTH_KEYCLOAK_ID!,
      clientSecret: "", // Public client — no secret needed
      issuer: process.env.AUTH_KEYCLOAK_ISSUER!,
      client: { token_endpoint_auth_method: "none" }, // PKCE-only public client
      checks: ["pkce", "state"],
    }),
  ],
  callbacks: {
    jwt({ token, profile }) {
      if (profile) {
        token.roles = (profile as any).realm_access?.roles ?? [];
      }
      return token;
    },
    session({ session, token }) {
      (session.user as any).roles = (token.roles as string[]) ?? [];
      return session;
    },
  },
};
