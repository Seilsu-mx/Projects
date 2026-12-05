import "server-only";
import { headers } from "next/headers";
import { getMarketBySlug, defaultMarket } from "@/config/markets";
import { DEFAULT_MARKET_SLUG, MARKET_HEADER, isMarketSlug, withMarket } from "@/lib/routes";

/** Market slug of the current request (set by middleware from the URL prefix). */
export async function requestMarketSlug(): Promise<string> {
  const h = await headers();
  const slug = h.get(MARKET_HEADER);
  return isMarketSlug(slug) ? slug : DEFAULT_MARKET_SLUG;
}

export async function requestMarket() {
  return getMarketBySlug(await requestMarketSlug()) ?? defaultMarket;
}

/** Prefix an app path with the current request's market: "/app" → "/mx/app". */
export async function mpath(path: string): Promise<string> {
  return withMarket(await requestMarketSlug(), path);
}
