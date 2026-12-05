import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { authConfig } from "@/auth.config";
import { db } from "@/lib/db";
import { verifyPassword } from "@/lib/auth/password";
import { signInSchema } from "@/lib/validation/schemas";
import { audit } from "@/server/audit";

class EmailNotVerified extends CredentialsSignin {
  code = "email_not_verified";
}

/**
 * Full Auth.js config (Node runtime). Credentials today; Google and Apple
 * providers slot into `providers` with the Prisma adapter in a later phase
 * (Account model already exists). See docs/DECISIONS.md ADR-005.
 */
export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(raw) {
        const parsed = signInSchema.safeParse(raw);
        if (!parsed.success) return null;
        const { email, password } = parsed.data;
        let user = await db.user.findUnique({ where: { email } });
        // Constant-ish work even when the user doesn't exist, to blunt enumeration timing.
        const ok = await verifyPassword(password, user?.passwordHash ?? null);
        if (!user || !ok || user.disabledAt) return null;
        if (!user.emailVerified) throw new EmailNotVerified();
        // Bootstrap: emails listed in SUPER_ADMIN_EMAILS become super admins on sign-in.
        // Lets the owner create the first staff account in production (the dev seed refuses to run there).
        const bootstrap = (process.env.SUPER_ADMIN_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
        if (bootstrap.includes(user.email.toLowerCase()) && user.role !== "SUPER_ADMIN") {
          const from = user.role;
          user = await db.user.update({ where: { id: user.id }, data: { role: "SUPER_ADMIN" } });
          await audit({ actorId: user.id, action: "user.role.bootstrap", entityType: "User", entityId: user.id, metadata: { from, to: "SUPER_ADMIN" } });
        }
        await db.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
        await audit({ actorId: user.id, action: "auth.sign_in", entityType: "User", entityId: user.id });
        return { id: user.id, email: user.email, name: user.name, role: user.role, sessionVersion: user.sessionVersion };
      },
    }),
  ],
});
