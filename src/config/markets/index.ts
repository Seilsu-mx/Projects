import { mexico } from "./mexico";
import type { MarketDefinition } from "./types";

export const markets: Record<string, MarketDefinition> = { MX: mexico };

/** Future markets shown as "planned" — no workflow is implied until defined. */
export const plannedMarkets = [
  { code: "US", brand: "LAND IT USA", name: "United States" },
  { code: "CO", brand: "LAND IT Colombia", name: "Colombia" },
  { code: "ES", brand: "LAND IT Spain", name: "Spain" },
  { code: "BR", brand: "LAND IT Brazil", name: "Brazil" },
] as const;

export function getMarket(code: string): MarketDefinition {
  const m = markets[code.toUpperCase()];
  if (!m) throw new Error(`Unknown market: ${code}`);
  return m;
}

export function getMarketBySlug(slug: string): MarketDefinition | undefined {
  return Object.values(markets).find((m) => m.slug === slug);
}

export const defaultMarket = mexico;
export type { MarketDefinition } from "./types";
