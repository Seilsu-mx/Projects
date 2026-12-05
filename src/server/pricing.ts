import "server-only";
import type { FeeKind as DbFeeKind } from "@prisma/client";
import { db } from "@/lib/db";
import { pricingCatalog as fallbackCatalog, type FeeKind, type Money, type PricingCatalog } from "@/config/pricing";

/**
 * Pricing catalog source (ADR-008). Reads PricingPackage / PriceComponent rows,
 * which Finance edits in /{market}/admin/pricing. Falls back to the config
 * catalog when the database is unreachable (local static builds) or the market
 * has no rows yet.
 */
export const dbKindToUi: Record<DbFeeKind, FeeKind | "additional_service"> = {
  SERVICE_FEE: "service_fee",
  NOTARIAL_FEE: "notarial_fee",
  GOVERNMENT_FEE: "government_fee",
  TRANSLATION: "translation",
  APOSTILLE: "apostille",
  THIRD_PARTY_PROFESSIONAL: "third_party_professional",
  ADDITIONAL_SERVICE: "additional_service",
};

export async function getPricingCatalog(marketCode: string): Promise<PricingCatalog> {
  try {
    const packages = await db.pricingPackage.findMany({
      where: { marketCode, active: true },
      include: { prices: { where: { kind: "SERVICE_FEE" } } },
    });
    if (!packages.length) throw new Error("no packages");
    const order = ["BASIC", "PROFESSIONAL", "PREMIUM"];
    packages.sort((a, b) => (order.indexOf(a.code) + 1 || 99) - (order.indexOf(b.code) + 1 || 99));
    const estimates = await db.priceComponent.findMany({ where: { marketCode, packageId: null }, orderBy: [{ sortOrder: "asc" }, { label: "asc" }] });

    return {
      isSample: false,
      marketCode,
      packages: packages.map((p) => ({
        code: p.code,
        name: p.name,
        summary: p.summary,
        includes: p.includes,
        featured: p.featured,
        footnote: p.footnote ?? undefined,
        serviceFee: Object.fromEntries(p.prices.filter((c) => c.amountMinor != null).map((c) => [c.currency, c.amountMinor!])) as Money,
      })),
      thirdParty: groupEstimates(estimates),
    };
  } catch (err) {
    if (marketCode !== fallbackCatalog.marketCode) throw new Error(`No pricing catalog for market ${marketCode}`);
    if ((err as Error).message !== "no packages") console.warn("[pricing] using config fallback:", (err as Error).message);
    return fallbackCatalog as unknown as PricingCatalog;
  }
}

type EstimateRow = { kind: DbFeeKind; label: string; description: string | null; currency: string; lowMinor: number | null; highMinor: number | null; per: string };

/** One UI line per fee kind; each currency is a separate row in the database. */
function groupEstimates(rows: EstimateRow[]): PricingCatalog["thirdParty"] {
  const byKind = new Map<string, PricingCatalog["thirdParty"][number]>();
  for (const r of rows) {
    const kind = dbKindToUi[r.kind];
    if (kind === "service_fee" || kind === "additional_service") continue;
    const line = byKind.get(kind) ?? { kind, label: r.label, description: r.description ?? "", low: {}, high: {}, per: r.per as "case" | "document" | "foreign_shareholder", billedAtCost: true as const };
    (line.low as Record<string, number>)[r.currency] = r.lowMinor ?? 0;
    (line.high as Record<string, number>)[r.currency] = r.highMinor ?? 0;
    byKind.set(kind, line);
  }
  return [...byKind.values()];
}
