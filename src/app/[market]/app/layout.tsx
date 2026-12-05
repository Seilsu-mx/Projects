import type { Metadata } from "next";
import { DashboardShell } from "@/components/app/dashboard-shell";
import { roleLabels } from "@/lib/auth/rbac";
import { requireUser } from "@/server/guards";

// Per-user, authenticated pages: never prerender.
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: { default: "Dashboard", template: "%s · LAND IT." }, robots: { index: false } };

export default async function CustomerAppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <DashboardShell variant="app" user={user} roleLabel={roleLabels[user.role]}>
      <main className="mx-auto w-full max-w-[1120px] flex-1 px-4 py-8 md:px-8 md:py-10">{children}</main>
    </DashboardShell>
  );
}
