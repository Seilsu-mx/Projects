import type { Metadata } from "next";
import { DashboardShell } from "@/components/app/dashboard-shell";
import { roleLabels } from "@/lib/auth/rbac";
import { requireStaff } from "@/server/guards";

// Per-user, authenticated pages: never prerender.
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · LAND IT. Admin" }, robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireStaff();
  return (
    <DashboardShell variant="admin" user={user} roleLabel={roleLabels[user.role]}>
      <div className="border-b border-line bg-mist-2 px-4 py-1.5 text-center text-[12px] text-slate">
        Live data. Email, payments and KYC providers are <span className="font-medium text-ink">mocked</span> until Phase 4; customer emails are written to the server log.
      </div>
      <main className="mx-auto w-full max-w-[1240px] flex-1 px-4 py-8 md:px-8 md:py-10">{children}</main>
    </DashboardShell>
  );
}
