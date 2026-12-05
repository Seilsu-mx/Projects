import type { NextAuthConfig } from "next-auth";
import type { Role } from "@/lib/auth/rbac";
import { DEFAULT_MARKET_SLUG } from "@/lib/routes";

/**
 * Edge-safe Auth.js config shared by middleware and the full server config.
 * No database access here. Coarse route protection lives in src/middleware.ts;
 * every server action / data loader re-checks permissions (src/server/guards.ts).
 */
export const authConfig = {
  // Auth.js only uses these for its own error redirects; routing lives in middleware.ts.
  pages: { signIn: `/${DEFAULT_MARKET_SLUG}/sign-in`, error: `/${DEFAULT_MARKET_SLUG}/sign-in`, verifyRequest: `/${DEFAULT_MARKET_SLUG}/verify-email` },
  session: { strategy: "jwt", maxAge: 60 * 60 * 8, updateAge: 60 * 30 },
  providers: [],
  callbacks: {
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
