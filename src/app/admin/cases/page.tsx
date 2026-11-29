import type { Metadata } from "next";
import { Search } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { CasesTable } from "@/components/admin/cases-table";
import { Input } from "@/components/ui/input";
import { requirePermission } from "@/server/guards";

export const metadata: Metadata = { title: "Cases" };

export default async function CasesPage() {
  await requirePermission("cases:read");
  return (
    <div className="space-y-6">
      <PageHeader title="Cases" description="Every incorporation, its stage, owner and assigned provider." />
      <div className="relative max-w-sm"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate" /><Input placeholder="Search by case, company or customer" className="pl-9" /></div>
      <CasesTable />
      <p className="text-[12.5px] text-slate">Stage updates by Operations and Legal will require documentary evidence for government and notarial stages (enforced in the service layer).</p>
    </div>
  );
}
