import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { can, isStaff, type Permission } from "@/lib/auth/rbac";
import { mpath } from "@/server/market";

/**
 * Server-side authorization. Call at the top of every protected loader/action.
 * Also enforces session revocation: a JWT whose sessionVersion no longer
 * matches the user row (password change, "sign out everywhere", role change,
 * disabled account) is rejected.
 */
export const requireUser = cache(async () => {
  const session = await auth();
  if (!session?.user) redirect(await mpath("/sign-in"));
  const row = await db.user.findUnique({
    where: { id: session.user.id },
    select: { sessionVersion: true, disabledAt: true, role: true, name: true, email: true },
  });
  if (!row || row.disabledAt || row.sessionVersion !== (session.user.sessionVersion ?? 0) || row.role !== session.user.role) {
    redirect(await mpath("/sign-in?expired=1"));
  }
  return { ...session.user, name: row.name, email: row.email };
});

export async function requireStaff() {
  const user = await requireUser();
  if (!isStaff(user.role)) redirect(await mpath("/app"));
  return user;
}

export async function requirePermission(permission: Permission) {
  const user = await requireUser();
  if (!can(user.role, permission)) redirect(await mpath(isStaff(user.role) ? "/admin?denied=1" : "/app"));
  return user;
}

/** For server actions: returns null instead of redirecting. */
export async function currentUserOrNull() {
  const session = await auth();
  if (!session?.user) return null;
  const row = await db.user.findUnique({ where: { id: session.user.id }, select: { sessionVersion: true, disabledAt: true } });
  if (!row || row.disabledAt || row.sessionVersion !== (session.user.sessionVersion ?? 0)) return null;
  return session.user;
}
