import type { Metadata } from "next";
import { Search } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { CasesTable } from "@/components/admin/cases-table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Link from "@/components/routing/link";
import { requirePermission } from "@/server/guards";
import { requestMarket } from "@/server/market";
import { listCases } from "@/server/admin/queries";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Cases" };

const FILTERS = [
  { key: "OPEN", label: "Open" },
  { key: "ON_HOLD", label: "On hold" },
  { key: "COMPLETED", label: "Completed" },
  { key: "CANCELLED", label: "Cancelled" },
  { key: "ALL", label: "All" },
];

export default async function CasesPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string }> }) {
  await requirePermission("cases:read");
  const market = await requestMarket();
  const { q = "", status = "OPEN" } = await searchParams;
  const rows = await listCases(market.code, { q, status });
  return (
    <div className="space-y-6">
      <PageHeader title="Cases" description="Every incorporation, its stage, owner and assigned provider." />
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <nav className="flex flex-wrap gap-1" aria-label="Filter by status">
          {FILTERS.map((f) => (
            <Link
              key={f.key}
              href={`/admin/cases?status=${f.key}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
              aria-current={status === f.key ? "page" : undefined}
              className={cn("rounded-full border px-3 py-1 text-[12.5px] transition-colors", status === f.key ? "border-ink bg-ink text-white" : "border-line bg-white text-slate hover:text-ink")}
            >
              {f.label}
            </Link>
          ))}
        </nav>
        <form className="flex max-w-sm flex-1 gap-2" role="search">
          <input type="hidden" name="status" value={status} />
          <div className="relative flex-1"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate" /><Input name="q" defaultValue={q} placeholder="Case, company, customer or email" className="pl-9" /></div>
          <Button type="submit" variant="secondary">Search</Button>
        </form>
      </div>
      <CasesTable rows={rows} empty={q ? `No cases match “${q}”.` : "No cases with this status."} />
      <p className="text-[12.5px] text-slate">Government and notarial stages can only be completed with an approved evidence document on file (enforced server-side).</p>
    </div>
  );
}
