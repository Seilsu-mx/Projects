import type { NextAuthConfig } from "next-auth";
import { isStaff, type Role } from "@/lib/auth/rbac";

/**
 * Edge-safe Auth.js config shared by middleware and the full server config.
 * No database access here. Route protection is coarse-grained; every server
 * action / data loader re-checks permissions (see src/server/guards.ts).
 */
export const authConfig = {
  pages: { signIn: "/sign-in", error: "/sign-in", verifyRequest: "/verify-email" },
  session: { strategy: "jwt", maxAge: 60 * 60 * 8, updateAge: 60 * 30 },
  providers: [],
  callbacks: {
    authorized({ auth, request }) {
      const { pathname } = request.nextUrl;
      const role = auth?.user?.role as Role | undefined;
      if (pathname.startsWith("/admin")) {
        if (!auth?.user) return false;
        return isStaff(role) ? true : Response.redirect(new URL("/app", request.nextUrl));
      }
      if (pathname.startsWith("/app")) return !!auth?.user;
      if (["/sign-in", "/sign-up"].includes(pathname) && auth?.user && !request.nextUrl.searchParams.has("expired")) {
        return Response.redirect(new URL(isStaff(role) ? "/admin" : "/app", request.nextUrl));
      }
      return true;
    },
    jwt({ token, user }) {
      if (user) {
        token.role = (user as { role?: Role }).role ?? "CUSTOMER";
        token.uid = user.id;
        token.sv = (user as { sessionVersion?: number }).sessionVersion ?? 0;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.uid as string;
        session.user.role = token.role as Role;
        session.user.sessionVersion = (token.sv as number) ?? 0;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
