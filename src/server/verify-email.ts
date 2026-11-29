import "server-only";
import { db } from "@/lib/db";
import { hashToken } from "@/lib/auth/tokens";
import { audit } from "@/server/audit";

export async function consumeVerificationToken(email: string, token: string) {
  const tokenHash = hashToken(token);
  const record = await db.verificationToken.findUnique({ where: { tokenHash } });
  if (!record || record.identifier !== email.toLowerCase()) return "invalid" as const;
  if (record.expires < new Date()) {
    await db.verificationToken.delete({ where: { tokenHash } });
    return "expired" as const;
  }
  const user = await db.user.update({ where: { email: record.identifier }, data: { emailVerified: new Date() } });
  await db.verificationToken.delete({ where: { tokenHash } });
  await audit({ actorId: user.id, action: "auth.email_verified", entityType: "User", entityId: user.id });
  return "verified" as const;
}
