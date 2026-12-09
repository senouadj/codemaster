import NextAuth from "next-auth";
import { authConfig } from "@/auth.config";

/**
 * Protection middleware.
 * /dashboard and every child route need a session.
 * Without one, the request is sent to /login.
 */
export default NextAuth(authConfig).auth;

export const config = {
  matcher: ["/dashboard/:path*"],
};
