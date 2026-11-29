import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { Badge } from "@/components/ui/badge";
import { getPricingCatalog } from "@/server/pricing";
import { requirePermission } from "@/server/guards";
import { formatMoney } from "@/lib/utils";

export const metadata: Metadata = { title: "Pricing" };

export default async function AdminPricingPage() {
  await requirePermission("pricing:manage");
  const c = await getPricingCatalog("MX");
  return (
    <div className="space-y-6">
      <PageHeader title="Pricing catalog" description="Packages and pass-through fee estimates per market and currency. Editing (backed by PricingPackage / PriceComponent) arrives in Phase 3." actions={c.isSample ? <Badge tone="warning" dot>Sample catalog</Badge> : undefined} />
      <div className="overflow-x-auto rounded-[var(--radius-lg)] border border-line bg-white shadow-soft">
        <table className="w-full min-w-[640px] text-left text-[13.5px]">
          <thead className="border-b border-line-2 bg-mist-2 text-[12px] text-slate"><tr><th className="px-4 py-2.5 font-medium">Item</th><th className="px-4 py-2.5 font-medium">Type</th><th className="px-4 py-2.5 font-medium">MXN</th><th className="px-4 py-2.5 font-medium">USD</th></tr></thead>
          <tbody className="divide-y divide-line-2">
            {c.packages.map((p) => (
              <tr key={p.code}><td className="px-4 py-3 font-medium">{p.name} package</td><td className="px-4 py-3 text-slate">LAND IT. service fee</td><td className="px-4 py-3 font-mono">{formatMoney(p.serviceFee.MXN ?? 0, "MXN")}</td><td className="px-4 py-3 font-mono">{formatMoney(p.serviceFee.USD ?? 0, "USD")}</td></tr>
            ))}
            {c.thirdParty.map((t) => (
              <tr key={t.kind}><td className="px-4 py-3 font-medium">{t.label}</td><td className="px-4 py-3 text-slate">Pass-through · per {t.per}</td><td className="px-4 py-3 font-mono text-slate">{formatMoney(t.low.MXN ?? 0, "MXN")}–{formatMoney(t.high.MXN ?? 0, "MXN")}</td><td className="px-4 py-3 font-mono text-slate">{formatMoney(t.low.USD ?? 0, "USD")}–{formatMoney(t.high.USD ?? 0, "USD")}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
