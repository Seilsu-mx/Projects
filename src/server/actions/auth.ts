"use server";

import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { signIn, signOut } from "@/auth";
import { db } from "@/lib/db";
import { integrations } from "@/lib/integrations";
import { hashPassword } from "@/lib/auth/password";
import { createToken, hashToken } from "@/lib/auth/tokens";
import { clientIpHash, rateLimit } from "@/lib/rate-limit";
import { forgotPasswordSchema, resetPasswordSchema, signInSchema, signUpSchema, toFieldErrors, type FieldErrors } from "@/lib/validation/schemas";
import { siteConfig } from "@/config/site";
import { audit } from "@/server/audit";
import { mpath } from "@/server/market";

export type FormState = { ok?: boolean; message?: string; errors?: FieldErrors; devLink?: string };

const VERIFY_TTL_MS = 24 * 60 * 60 * 1000;
const RESET_TTL_MS = 60 * 60 * 1000;
// Mock email: show links on screen in development, or in a preview deployment that opts in.
const showDevLinks = integrations.email.mode === "mock" && (process.env.NODE_ENV !== "production" || process.env.SHOW_DEV_EMAIL_LINKS === "true");

async function limited(bucket: string, limit = 8) {
  const ip = await clientIpHash();
  return !rateLimit(`${bucket}:${ip}`, limit, 15 * 60_000).ok;
}

async function sendVerification(email: string) {
  const { token, tokenHash } = createToken();
  await db.verificationToken.deleteMany({ where: { identifier: email } });
  await db.verificationToken.create({ data: { identifier: email, tokenHash, expires: new Date(Date.now() + VERIFY_TTL_MS) } });
  const link = `${siteConfig.url}${await mpath("/verify-email")}?token=${token}&email=${encodeURIComponent(email)}`;
  await integrations.email.send({
    to: email,
    subject: "Confirm your email for LAND IT.",
    text: `Confirm your email address to continue:\n${link}\n\nThis link expires in 24 hours.`,
  });
  return link;
}

export async function signUpAction(_: FormState, formData: FormData): Promise<FormState> {
  if (await limited("signup", 5)) return { message: "Too many attempts. Please try again in a few minutes." };
  const parsed = signUpSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { errors: toFieldErrors(parsed.error) };
  const { name, email, password } = parsed.data;

  const existing = await db.user.findUnique({ where: { email } });
  let devLink: string | undefined;
  if (!existing) {
    const user = await db.user.create({
      data: { name, email, passwordHash: await hashPassword(password), role: "CUSTOMER", customer: { create: {} } },
    });
    await audit({ actorId: user.id, action: "auth.sign_up", entityType: "User", entityId: user.id });
    devLink = await sendVerification(email);
  } else if (!existing.emailVerified) {
    devLink = await sendVerification(email);
  }
  // Same response whether or not the account existed (no account enumeration).
  return { ok: true, message: `We sent a confirmation link to ${email}.`, devLink: showDevLinks ? devLink : undefined };
}

export async function signInAction(_: FormState, formData: FormData): Promise<FormState> {
  if (await limited("signin", 10)) return { message: "Too many attempts. Please try again in a few minutes." };
  const parsed = signInSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { errors: toFieldErrors(parsed.error) };
  const callbackUrl = String(formData.get("callbackUrl") || "");
  try {
    const user = await db.user.findUnique({ where: { email: parsed.data.email }, select: { role: true } });
    const bootstrap = (process.env.SUPER_ADMIN_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase());
    const willBeStaff = (user && user.role !== "CUSTOMER" && user.role !== "PROVIDER") || bootstrap.includes(parsed.data.email.toLowerCase());
    const fallback = willBeStaff ? "/admin" : "/app";
    const safeCallback = callbackUrl.startsWith("/") && !callbackUrl.startsWith("//") ? await mpath(callbackUrl) : await mpath(fallback);
    await signIn("credentials", { ...parsed.data, redirectTo: safeCallback });
    return { ok: true };
  } catch (e) {
    if (e instanceof AuthError) {
      if ((e as { code?: string }).code === "email_not_verified") {
        return { message: "Please confirm your email first. Check your inbox for the link." };
      }
      return { message: "Incorrect email or password." };
    }
    throw e; // NEXT_REDIRECT
  }
}

export async function forgotPasswordAction(_: FormState, formData: FormData): Promise<FormState> {
  if (await limited("forgot", 5)) return { message: "Too many attempts. Please try again in a few minutes." };
  const parsed = forgotPasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { errors: toFieldErrors(parsed.error) };
  const user = await db.user.findUnique({ where: { email: parsed.data.email } });
  let devLink: string | undefined;
  if (user && !user.disabledAt) {
    const { token, tokenHash } = createToken();
    await db.passwordResetToken.create({ data: { userId: user.id, tokenHash, expires: new Date(Date.now() + RESET_TTL_MS) } });
    devLink = `${siteConfig.url}${await mpath("/reset-password")}?token=${token}`;
    await integrations.email.send({ to: user.email, subject: "Reset your LAND IT. password", text: `Reset your password:\n${devLink}\n\nThis link expires in 1 hour. If you didn’t request it, ignore this email.` });
    await audit({ actorId: user.id, action: "auth.password_reset_requested", entityType: "User", entityId: user.id });
  }
  return { ok: true, message: "If an account exists for that email, we sent a reset link.", devLink: showDevLinks ? devLink : undefined };
}

export async function resetPasswordAction(_: FormState, formData: FormData): Promise<FormState> {
  if (await limited("reset", 8)) return { message: "Too many attempts. Please try again in a few minutes." };
  const parsed = resetPasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { errors: toFieldErrors(parsed.error) };
  const record = await db.passwordResetToken.findUnique({ where: { tokenHash: hashToken(parsed.data.token) } });
  if (!record || record.usedAt || record.expires < new Date()) return { message: "This reset link is invalid or has expired. Request a new one." };
  await db.$transaction([
    db.user.update({ where: { id: record.userId }, data: { passwordHash: await hashPassword(parsed.data.password) } }),
    db.passwordResetToken.update({ where: { id: record.id }, data: { usedAt: new Date() } }),
    db.passwordResetToken.deleteMany({ where: { userId: record.userId, usedAt: null } }),
  ]);
  await audit({ actorId: record.userId, action: "auth.password_reset", entityType: "User", entityId: record.userId });
  redirect(await mpath("/sign-in?reset=1"));
}

export async function signOutAction() {
  await signOut({ redirectTo: await mpath("/") });
}
