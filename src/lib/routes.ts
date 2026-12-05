/**
 * Market-prefixed routing (ADR-014). Every user-facing route lives under a
 * market slug: landit.global/mx/pricing, /mx/app, /mx/admin. Pure and
 * edge-safe: used by middleware, server code and client components.
 *
 * Keep MARKET_SLUGS in sync with src/config/markets (checked at build in
 * src/app/[market]/layout.tsx). It is duplicated here so middleware does not
 * bundle the full market configuration.
 */
export const MARKET_SLUGS = ["mx"] as const;
export type MarketSlug = (typeof MARKET_SLUGS)[number];
export const DEFAULT_MARKET_SLUG: MarketSlug = "mx";

/** Request header set by middleware so server code knows the active market. */
export const MARKET_HEADER = "x-landit-market";

export function isMarketSlug(s: string | undefined | null): s is MarketSlug {
  return !!s && (MARKET_SLUGS as readonly string[]).includes(s);
}

/** "/pricing" → "/mx/pricing". Leaves external, hash, API and already-prefixed URLs alone. */
export function withMarket(slug: string, href: string): string {
  if (!href.startsWith("/") || href.startsWith("//") || href.startsWith("/api/")) return href;
  const first = href.split(/[/?#]/)[1];
  if (isMarketSlug(first)) return href;
  if (href === "/") return `/${slug}`;
  if (href.startsWith("/?") || href.startsWith("/#")) return `/${slug}${href.slice(1)}`;
  return `/${slug}${href}`;
}

/** "/mx/app/documents" → { slug: "mx", path: "/app/documents" }. */
export function splitMarket(pathname: string): { slug: MarketSlug | null; path: string } {
  const parts = pathname.split("/");
  if (isMarketSlug(parts[1])) return { slug: parts[1], path: "/" + parts.slice(2).join("/") };
  return { slug: null, path: pathname };
}
