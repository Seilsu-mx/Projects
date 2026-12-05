import { notFound } from "next/navigation";
import { MarketProvider } from "@/components/routing/market-context";
import { markets, getMarketBySlug } from "@/config/markets";
import { MARKET_SLUGS } from "@/lib/routes";

// Only configured markets exist; any other prefix is a 404 (ADR-014). We use notFound()
// rather than `dynamicParams = false`, which makes revalidatePath() 404 prerendered pages
// (Next 15 NoFallbackError) — and the pricing page is revalidated from the admin.

export function generateStaticParams() {
  const configured = Object.values(markets).filter((m) => m.status === "live").map((m) => m.slug);
  const missing = configured.filter((s) => !(MARKET_SLUGS as readonly string[]).includes(s));
  if (missing.length) throw new Error(`Add market slug(s) ${missing.join(", ")} to MARKET_SLUGS in src/lib/routes.ts`);
  return configured.map((market) => ({ market }));
}

export default async function MarketLayout({ children, params }: { children: React.ReactNode; params: Promise<{ market: string }> }) {
  const { market } = await params;
  if (!getMarketBySlug(market)) notFound();
  return <MarketProvider slug={market}>{children}</MarketProvider>;
}
