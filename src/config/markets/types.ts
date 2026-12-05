/**
 * Market abstraction. Core code must only depend on these types — never on
 * a specific country. Each market (MX today; US, CO, ES, BR later) provides a
 * MarketDefinition. See docs/DECISIONS.md ADR-004.
 */
export type CurrencyCode = "MXN" | "USD" | "COP" | "EUR" | "BRL";

/** Who performs a step. Drives the transparency labels shown to customers. */
export type StepActor = "customer" | "platform" | "professional" | "authority";

/** How a step happens. `in_person` must be shown explicitly; never hidden. */
export type StepMode = "automated" | "remote" | "in_person_possible" | "in_person_required";

export type LegalEntityType = {
  code: string;
  name: string;
  shortName: string;
  summary: string;
  bestFor: string;
  considerations: string[];
  minShareholders: number;
  allowsCorporateShareholders: boolean;
};

export type WorkflowStageDefinition = {
  key: string;
  order: number;
  title: string;
  description: string;
  actor: StepActor;
  mode: StepMode;
  requiredDocuments: string[];
  /** Human-readable, indicative only. Real estimates are set per case by operations. */
  indicativeTimeline: string;
  /** Government / notarial stages require documentary evidence before completion. */
  requiresEvidence: boolean;
};

export type DocumentCategoryDefinition = { key: string; label: string; description: string };

export type MarketDefinition = {
  code: string; // ISO 3166-1 alpha-2
  /** URL prefix for this market, e.g. "mx" → landit.global/mx. Lowercase, unique. See ADR-014. */
  slug: string;
  name: string;
  brand: string; // e.g. "LAND IT Mexico"
  status: "live" | "planned";
  defaultCurrency: CurrencyCode;
  supportedCurrencies: CurrencyCode[];
  locales: string[];
  entityTypes: LegalEntityType[];
  workflow: WorkflowStageDefinition[];
  documentCategories: DocumentCategoryDefinition[];
  /** Business rules that trigger manual professional review. */
  reviewTriggers: { key: string; label: string; description: string }[];
};
