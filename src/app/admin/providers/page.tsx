import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { sampleProviders } from "@/lib/sample-data";
import { requirePermission } from "@/server/guards";

export const metadata: Metadata = { title: "Providers" };

export default async function ProvidersPage() {
  await requirePermission("providers:manage");
  return (
    <div className="space-y-6">
      <PageHeader title="Providers" description="Notaries, public brokers, lawyers, accountants, translators and banking partners. Credentials are verified by Legal before activation." actions={<Button size="sm"><Plus /> Add provider</Button>} />
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {sampleProviders.map((p) => (
          <div key={p.id} className="rounded-[var(--radius-lg)] border border-line bg-white p-5 shadow-soft">
            <div className="flex items-start justify-between gap-3">
              <div><p className="text-[14.5px] font-semibold">{p.name}</p><p className="text-[12.5px] text-slate">{p.kind}</p></div>
              <Badge tone={p.status === "Verified" ? "success" : "warning"} dot>{p.status}</Badge>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-line-2 pt-4 text-[12.5px]">
              <div><dt className="text-slate">Coverage</dt><dd className="mt-0.5">{p.coverage.join(", ")}</dd></div>
              <div><dt className="text-slate">Active cases</dt><dd className="mt-0.5">{p.activeCases}</dd></div>
              <div className="col-span-2"><dt className="text-slate">Availability</dt><dd className="mt-0.5">{p.availability}</dd></div>
            </dl>
          </div>
        ))}
      </div>
    </div>
  );
}
