"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { signOut } from "@/auth";
import { db } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { passwordSchema, toFieldErrors } from "@/lib/validation/schemas";
import { rateLimit } from "@/lib/rate-limit";
import { audit } from "@/server/audit";
import { currentUserOrNull } from "@/server/guards";
import type { FormState } from "./auth";
import { mpath } from "@/server/market";

export async function updateProfileAction(_: FormState, formData: FormData): Promise<FormState> {
  const user = await currentUserOrNull();
  if (!user) return { message: "Your session has ended. Please sign in again." };
  const parsed = z.object({ name: z.string().trim().min(2, "Enter your name").max(120) }).safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { errors: toFieldErrors(parsed.error) };
  await db.user.update({ where: { id: user.id }, data: { name: parsed.data.name } });
  await audit({ actorId: user.id, action: "user.profile_updated", entityType: "User", entityId: user.id });
  revalidatePath(await mpath("/app"), "layout");
  return { ok: true, message: "Profile saved." };
}

export async function changePasswordAction(_: FormState, formData: FormData): Promise<FormState> {
  const user = await currentUserOrNull();
  if (!user) return { message: "Your session has ended. Please sign in again." };
  if (!rateLimit(`pw:${user.id}`, 5, 15 * 60_000).ok) return { message: "Too many attempts. Try again later." };
  const parsed = z
    .object({ current: z.string().min(1, "Enter your current password"), password: passwordSchema, confirm: z.string() })
    .refine((v) => v.password === v.confirm, { message: "Passwords don’t match", path: ["confirm"] })
    .safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { errors: toFieldErrors(parsed.error) };
  const row = await db.user.findUnique({ where: { id: user.id } });
  if (!row || !(await verifyPassword(parsed.data.current, row.passwordHash))) return { errors: { current: "Current password is incorrect" } };
  // Bumping sessionVersion signs out every device, including this one.
  await db.user.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(parsed.data.password), sessionVersion: { increment: 1 } } });
  await audit({ actorId: user.id, action: "auth.password_changed", entityType: "User", entityId: user.id });
  await signOut({ redirect: false });
  redirect(await mpath("/sign-in?reset=1"));
}

export async function signOutEverywhereAction() {
  const user = await currentUserOrNull();
  if (user) {
    await db.user.update({ where: { id: user.id }, data: { sessionVersion: { increment: 1 } } });
    await audit({ actorId: user.id, action: "auth.sign_out_everywhere", entityType: "User", entityId: user.id });
  }
  await signOut({ redirectTo: await mpath("/sign-in") });
}
