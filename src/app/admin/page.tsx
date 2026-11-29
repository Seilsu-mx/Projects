import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Kpi } from "@/components/admin/kpi";
import { CasesTable } from "@/components/admin/cases-table";
import { FormAlert } from "@/components/ui/form-bits";
import { sampleAdminCases, sampleKpis } from "@/lib/sample-data";
import { formatMoney } from "@/lib/utils";
import { requireStaff } from "@/server/guards";

export default async function AdminOverview({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  await requireStaff();
  const { denied } = await searchParams;
  const k = sampleKpis;
  const attention = sampleAdminCases.filter((c) => c.attention);
  return (
    <div className="space-y-8">
      {denied && <FormAlert>Your role doesn’t have access to that area.</FormAlert>}
      <PageHeader eyebrow="LAND IT Mexico" title="Operations overview" description="Sample metrics. Live figures are computed from cases, documents and payments once data loaders are connected." />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="Total customers" value={String(k.totalCustomers)} />
        <Kpi label="Active incorporations" value={String(k.activeIncorporations)} />
        <Kpi label="Pending KYC" value={String(k.pendingKyc)} />
        <Kpi label="Companies incorporated" value={String(k.companiesIncorporated)} />
        <Kpi label="Pending documents" value={String(k.pendingDocuments)} />
        <Kpi label="Outstanding payments" value={formatMoney(k.outstandingPaymentsMinor, "MXN")} />
        <Kpi label="Avg. processing time" value={k.avgProcessingDays ? `${k.avgProcessingDays} days` : "—"} hint="Needs more completed cases" />
        <Kpi label="Revenue" value={formatMoney(k.revenueMinor, "MXN")} accent hint="Sample · service fees only" />
      </div>
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-[15px] font-semibold"><AlertCircle className="size-4 text-amber-600" /> Cases requiring attention <span className="rounded-full bg-mist px-2 text-[12px] font-medium text-slate">{attention.length}</span></h2>
          <Link href="/admin/cases" className="text-[13px] text-slate hover:text-ink">All cases</Link>
        </div>
        <CasesTable rows={attention} />
      </section>
    </div>
  );
}
