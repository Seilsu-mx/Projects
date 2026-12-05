import type { CurrencyCode } from "./markets/types";

/**
 * Pricing catalog (Mexico).
 *
 * Prices are NOT hardcoded into UI components. Pages read from a catalog
 * (PricingPackage / PriceComponent rows edited in /mx/admin/pricing; this file
 * seeds those rows and is the fallback when no database is reachable). While `isSample` is true the UI shows a
 * "sample pricing" notice. All amounts are in minor units (cents).
 */
export type Money = Partial<Record<CurrencyCode, number>>;

export type FeeKind =
  | "service_fee" // LAND IT. fee
  | "notarial_fee"
  | "government_fee"
  | "translation"
  | "apostille"
  | "third_party_professional";

export type PricingPackage = {
  code: "BASIC" | "PROFESSIONAL" | "PREMIUM";
  name: string;
  summary: string;
  serviceFee: Money;
  includes: string[];
  /** Shown with an asterisk next to the price. */
  footnote?: string;
  featured?: boolean;
};

export type ThirdPartyEstimate = {
  kind: Exclude<FeeKind, "service_fee">;
  label: string;
  description: string;
  /** Range in minor units. `per` multiplies the amount (e.g. per document). */
  low: Money;
  high: Money;
  per?: "case" | "document" | "foreign_shareholder";
  billedAtCost: true;
};

export const pricingCatalog = {
  isSample: false, // prices approved by the LAND IT. team on 2026-11-29
  marketCode: "MX",
  packages: [
    {
      code: "BASIC",
      name: "Basic",
      summary: "Company incorporation, coordinated end to end.",
      serviceFee: { MXN: 2490000, USD: 139000 },
      footnote: "Notarial fees for the incorporation deed are paid separately and typically range from $20,000 to $25,000 MXN.",
      includes: [
        "Guided onboarding and KYC",
        "Name authorization request",
        "Bylaws prepared by a professional",
        "Notarial incorporation coordination",
        "Commercial registry filing",
        "Digital corporate document vault",
      ],
    },
    {
      code: "PROFESSIONAL",
      name: "Professional",
      summary: "Incorporation plus structuring and tax registration assistance.",
      serviceFee: { MXN: 3990000, USD: 219000 },
      featured: true,
      includes: [
        "Everything in Basic",
        "Corporate structuring review",
        "Shareholder agreement guidance",
        "Tax registration (RFC) assistance",
        "Foreign investment registry guidance",
        "Priority support",
      ],
    },
    {
      code: "PREMIUM",
      name: "Premium",
      summary: "Full landing: representation, e.firma and banking assistance.",
      serviceFee: { MXN: 5990000, USD: 329000 },
      includes: [
        "Everything in Professional",
        "Local representation coordination",
        "e.firma appointment management",
        "Business banking assistance",
        "Dedicated case manager",
        "30 days of post-incorporation support",
      ],
    },
  ] satisfies PricingPackage[],
  thirdParty: [
    { kind: "notarial_fee", label: "Notarial fees", description: "Charged by the notary or public broker for the incorporation deed.", low: { MXN: 2000000, USD: 112000 }, high: { MXN: 2500000, USD: 140000 }, per: "case", billedAtCost: true },
    { kind: "government_fee", label: "Government fees", description: "Registry and filing duties paid to authorities.", low: { MXN: 250000, USD: 14000 }, high: { MXN: 600000, USD: 34000 }, per: "case", billedAtCost: true },
    { kind: "translation", label: "Certified translations", description: "Required for documents not issued in Spanish.", low: { MXN: 120000, USD: 7000 }, high: { MXN: 250000, USD: 14000 }, per: "document", billedAtCost: true },
    { kind: "apostille", label: "Apostille", description: "Obtained in the country that issued the document; cost varies by country.", low: { MXN: 50000, USD: 3000 }, high: { MXN: 300000, USD: 17000 }, per: "document", billedAtCost: true },
    { kind: "third_party_professional", label: "Third-party professional fees", description: "Only if your case needs specialized advice, quoted before any work begins.", low: { MXN: 0, USD: 0 }, high: { MXN: 1000000, USD: 56000 }, per: "case", billedAtCost: true },
  ] satisfies ThirdPartyEstimate[],
} as const;

/** Shape consumed by the UI. Built from the database (admin-editable) with this file as fallback. */
export type PricingCatalog = {
  isSample: boolean;
  marketCode: string;
  packages: { code: string; name: string; summary: string; serviceFee: Money; includes: string[]; footnote?: string; featured?: boolean }[];
  thirdParty: { kind: Exclude<FeeKind, "service_fee">; label: string; description: string; low: Money; high: Money; per?: "case" | "document" | "foreign_shareholder"; billedAtCost: true }[];
};
