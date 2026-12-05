"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { DEFAULT_MARKET_SLUG, splitMarket, withMarket } from "@/lib/routes";

const MarketContext = React.createContext<string>(DEFAULT_MARKET_SLUG);

export function MarketProvider({ slug, children }: { slug: string; children: React.ReactNode }) {
  return <MarketContext.Provider value={slug}>{children}</MarketContext.Provider>;
}

export function useMarketSlug() {
  return React.useContext(MarketContext);
}

/** Returns a function that prefixes app paths with the active market ("/pricing" → "/mx/pricing"). */
export function useMarketHref() {
  const slug = useMarketSlug();
  return React.useCallback((href: string) => withMarket(slug, href), [slug]);
}

/** Current pathname without the market prefix ("/mx/app" → "/app"). */
export function useMarketPathname() {
  return splitMarket(usePathname()).path;
}
