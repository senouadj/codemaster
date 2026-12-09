import type { NextAuthConfig } from "next-auth";

/**
 * Edge-safe part of the auth config.
 * It has no Node.js imports, so middleware can load it.
 * The Credentials provider lives in auth.ts.
 */
export const authConfig = {
  pages: {
    signIn: "/login",
  },
  session: { strategy: "jwt" },
  trustHost: true,
  providers: [],
  callbacks: {
    authorized({ auth, request }) {
      const isProtected = request.nextUrl.pathname.startsWith("/dashboard");
      if (!isProtected) return true;
      return Boolean(auth?.user);
    },
  },
} satisfies NextAuthConfig;
