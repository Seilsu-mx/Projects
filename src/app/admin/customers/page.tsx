import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { Badge } from "@/components/ui/badge";
import { sampleAdminCases } from "@/lib/sample-data";
import { requirePermission } from "@/server/guards";

export const metadata: Metadata = { title: "Customers" };

export default async function CustomersPage() {
  await requirePermission("customers:read");
  return (
    <div className="space-y-6">
      <PageHeader title="Customers" description="Profiles, KYC status and companies. Access to sensitive fields is logged." />
      <div className="overflow-hidden rounded-[var(--radius-lg)] border border-line bg-white shadow-soft">
        <ul className="divide-y divide-line-2">
          {sampleAdminCases.map((c) => (
            <li key={c.ref} className="flex flex-wrap items-center gap-4 px-5 py-4">
              <span className="grid size-9 place-items-center rounded-full bg-mist text-[13px] font-semibold">{c.customer[0]}</span>
              <div className="min-w-0 flex-1"><p className="text-[14px] font-medium">{c.customer} <span className="font-normal text-slate">(sample)</span></p><p className="text-[12.5px] text-slate">{c.company} · {c.entity}</p></div>
              <Badge tone={c.stage === "KYC Verification" ? "info" : "success"} dot>{c.stage === "KYC Verification" ? "KYC under review" : "KYC verified"}</Badge>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
