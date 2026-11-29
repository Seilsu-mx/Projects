import "server-only";
import { pricingCatalog, type PricingCatalog } from "@/config/pricing";

/**
 * Pricing catalog source. Phase 1 returns the sample catalog from config.
 * Phase 3 will read PricingPackage / PriceComponent rows (editable in
 * /admin/pricing) and fall back to the sample only in development.
 */
export async function getPricingCatalog(marketCode: string): Promise<PricingCatalog> {
  if (marketCode !== pricingCatalog.marketCode) throw new Error(`No pricing catalog for market ${marketCode}`);
  return pricingCatalog;
}
