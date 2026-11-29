import "server-only";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { can, isStaff, type Permission } from "@/lib/auth/rbac";

/** Server-side authorization. Call at the top of every protected loader/action. */
export async function requireUser() {
  const session = await auth();
  if (!session?.user) redirect("/sign-in");
  return session.user;
}

export async function requireStaff() {
  const user = await requireUser();
  if (!isStaff(user.role)) redirect("/app");
  return user;
}

export async function requirePermission(permission: Permission) {
  const user = await requireUser();
  if (!can(user.role, permission)) redirect(isStaff(user.role) ? "/admin?denied=1" : "/app");
  return user;
}
