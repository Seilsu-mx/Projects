import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EstimateForm, PackageForm, type EstimateValues } from "@/components/admin/pricing-forms";
import Link from "@/components/routing/link";
import { requirePermission } from "@/server/guards";
import { requestMarket } from "@/server/market";
import { getPricingForAdmin } from "@/server/admin/queries";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Pricing" };

const ESTIMATE_ORDER = ["NOTARIAL_FEE", "GOVERNMENT_FEE", "TRANSLATION", "APOSTILLE", "THIRD_PARTY_PROFESSIONAL"];

export default async function AdminPricingPage() {
  await requirePermission("pricing:manage");
  const market = await requestMarket();
  const { packages, estimates } = await getPricingForAdmin(market.code);

  const grouped = new Map<string, EstimateValues>();
  for (const r of estimates) {
    const e = grouped.get(r.kind) ?? { kind: r.kind, label: r.label, description: r.description ?? "", per: r.per, low: {}, high: {} };
    e.low[r.currency] = r.lowMinor;
    e.high[r.currency] = r.highMinor;
    grouped.set(r.kind, e);
  }
  const estimateRows = ESTIMATE_ORDER.map((k) => grouped.get(k) ?? { kind: k, label: k.replaceAll("_", " ").toLowerCase(), description: "", per: "case", low: {}, high: {} });

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={market.brand}
        title="Pricing catalog"
        description={<>Packages and pass-through estimates shown on the <Link href="/pricing" className="underline underline-offset-2">public pricing page</Link>. LAND IT. fees are fixed; third-party costs are ranges billed at cost.</>}
      />
      <section className="space-y-3">
        <h2 className="text-[15px] font-semibold">Packages</h2>
        {packages.map((p) => (
          <Card key={p.id}>
            <CardHeader>
              <CardTitle>{p.name} <span className="ml-1 font-mono text-[11px] font-normal text-slate">{p.code}</span></CardTitle>
              <div className="flex items-center gap-2">
                {p.featured && <Badge tone="accent">Featured</Badge>}
                {!p.active && <Badge tone="muted">Hidden</Badge>}
                <span className="text-[12px] text-slate">Updated {formatDate(p.updatedAt.toISOString())}</span>
              </div>
            </CardHeader>
            <CardBody>
              <PackageForm p={{ id: p.id, code: p.code, name: p.name, summary: p.summary, footnote: p.footnote ?? "", includes: p.includes, featured: p.featured, active: p.active, fees: Object.fromEntries(p.prices.map((c) => [c.currency, c.amountMinor])) }} />
            </CardBody>
          </Card>
        ))}
      </section>
      <section className="space-y-3">
        <h2 className="text-[15px] font-semibold">Third-party estimates</h2>
        <p className="text-[13px] text-slate">Shown as ranges in the cost estimator. Leave both values of a currency empty to hide it for that currency.</p>
        {estimateRows.map((e) => (
          <Card key={e.kind}>
            <CardBody><EstimateForm e={e} /></CardBody>
          </Card>
        ))}
      </section>
    </div>
  );
}
