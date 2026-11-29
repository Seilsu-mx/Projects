import type { Metadata } from "next";
import { DashboardShell } from "@/components/app/dashboard-shell";
import { SampleBanner } from "@/components/app/sample-banner";
import { roleLabels } from "@/lib/auth/rbac";
import { requireStaff } from "@/server/guards";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · LAND IT. Admin" }, robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireStaff();
  return (
    <DashboardShell variant="admin" user={user} roleLabel={roleLabels[user.role]}>
      <SampleBanner />
      <main className="mx-auto w-full max-w-[1240px] flex-1 px-4 py-8 md:px-8 md:py-10">{children}</main>
    </DashboardShell>
  );
}
