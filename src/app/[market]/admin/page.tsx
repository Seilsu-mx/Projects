import Link from "@/components/routing/link";
import { AlertCircle } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Kpi } from "@/components/admin/kpi";
import { CasesTable } from "@/components/admin/cases-table";
import { FormAlert } from "@/components/ui/form-bits";
import { formatMoney } from "@/lib/utils";
import { requireStaff } from "@/server/guards";
import { requestMarket } from "@/server/market";
import { getOverview } from "@/server/admin/queries";
import { can } from "@/lib/auth/rbac";

export default async function AdminOverview({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const user = await requireStaff();
  const market = await requestMarket();
  const { denied } = await searchParams;
  const k = await getOverview(market.code);
  const cur = market.defaultCurrency as "MXN" | "USD";
  return (
    <div className="space-y-8">
      {denied && <FormAlert>Your role doesn’t have access to that area.</FormAlert>}
      <PageHeader eyebrow={market.brand} title="Operations overview" description="Live figures from cases, documents and payments in this market." />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="Customers" value={String(k.customers)} />
        <Kpi label="Active incorporations" value={String(k.active)} />
        <Kpi label="KYC not verified" value={String(k.pendingKyc)} />
        <Kpi label="Companies incorporated" value={String(k.completed)} />
        <Kpi label="Documents to review" value={String(k.pendingDocs)} />
        <Kpi label="Outstanding payments" value={formatMoney(k.outstandingMinor, cur)} hint="Payments arrive in Phase 4" />
        <Kpi label="Avg. processing time" value={k.avgDays != null ? `${k.avgDays} days` : "—"} hint={k.avgDays == null ? "Needs completed cases" : "Opened → completed"} />
        <Kpi label="Revenue" value={can(user.role, "payments:read") ? formatMoney(k.revenueMinor, cur) : "—"} accent hint="Succeeded payments" />
      </div>
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-[15px] font-semibold"><AlertCircle className="size-4 text-amber-600" /> Cases requiring attention <span className="rounded-full bg-mist px-2 text-[12px] font-medium text-slate">{k.attention.length}</span></h2>
          <Link href="/admin/cases" className="text-[13px] text-slate hover:text-ink">All cases</Link>
        </div>
        <CasesTable rows={k.attention} empty="Nothing needs attention right now." />
      </section>
    </div>
  );
}
