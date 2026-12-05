import type { Metadata } from "next";
import { Users } from "lucide-react";
import Link from "@/components/routing/link";
import { EmptyState, PageHeader } from "@/components/app/page-header";
import { Badge } from "@/components/ui/badge";
import { CaseStatusBadge } from "@/components/admin/cases-table";
import { requirePermission } from "@/server/guards";
import { requestMarket } from "@/server/market";
import { listCustomers } from "@/server/admin/queries";
import { audit } from "@/server/audit";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Customers" };

const kycTone = { VERIFIED: "success", REJECTED: "danger", IN_REVIEW: "info", NOT_STARTED: "muted" } as const;

export default async function CustomersPage() {
  const user = await requirePermission("customers:read");
  const market = await requestMarket();
  const customers = await listCustomers(market.code);
  await audit({ actorId: user.id, action: "customer.list.view", entityType: "Customer", metadata: { count: customers.length } });
  return (
    <div className="space-y-6">
      <PageHeader title="Customers" description="Accounts, KYC status and companies. Viewing customer data is recorded in the audit log." />
      {customers.length ? (
        <div className="overflow-x-auto rounded-[var(--radius-lg)] border border-line bg-white shadow-soft">
          <table className="w-full min-w-[760px] text-left text-[13.5px]">
            <thead className="border-b border-line-2 bg-mist-2 text-[12px] text-slate">
              <tr>{["Customer", "Residence", "KYC", "Company", "Case", "Joined"].map((h) => <th key={h} className="px-4 py-2.5 font-medium">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-line-2">
              {customers.map((c) => {
                const company = c.companies[0];
                const kase = company?.cases[0];
                return (
                  <tr key={c.id}>
                    <td className="px-4 py-3"><p className="font-medium">{c.legalName ?? c.user.name ?? "—"}</p><p className="text-[12px] text-slate">{c.user.email}{!c.user.emailVerified && " · email not confirmed"}</p></td>
                    <td className="px-4 py-3 text-slate">{c.residenceCountry ?? "—"}</td>
                    <td className="px-4 py-3"><Badge tone={kycTone[c.kycStatus as keyof typeof kycTone] ?? "muted"} dot>{c.kycStatus.toLowerCase().replace("_", " ")}</Badge></td>
                    <td className="px-4 py-3">{company ? (company.approvedName ?? company.namePreferences[0] ?? "Unnamed") : <span className="text-slate">Onboarding</span>}</td>
                    <td className="px-4 py-3">{kase ? <Link href={`/admin/cases/${kase.id}`} className="inline-flex items-center gap-2 font-mono text-[12px] underline-offset-2 hover:underline">{kase.reference} <CaseStatusBadge status={kase.status} /></Link> : <span className="text-slate">—</span>}</td>
                    <td className="px-4 py-3 text-slate">{formatDate(c.user.createdAt.toISOString())}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState Icon={Users} title="No customers yet" description="Customers appear here once they create an account." />
      )}
    </div>
  );
}
