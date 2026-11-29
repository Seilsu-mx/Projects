/**
 * ──────────────────────────────────────────────────────────────────────
 *  DEVELOPMENT SAMPLE DATA — NOT REAL CUSTOMERS, CASES OR PROVIDERS.
 *  Used to render the customer app and admin dashboard foundations before
 *  data loaders are wired to Prisma (Phase 2/3). Every screen that renders
 *  this data shows a "Sample data" banner. Never import from production code
 *  paths that serve real users.
 * ──────────────────────────────────────────────────────────────────────
 */
import { mexico } from "@/config/markets/mexico";

export const IS_SAMPLE = true;

export type StageStatus =
  | "NOT_STARTED"
  | "PENDING"
  | "IN_PROGRESS"
  | "UNDER_REVIEW"
  | "WAITING_FOR_CLIENT"
  | "WAITING_FOR_AUTHORITY"
  | "COMPLETED"
  | "ON_HOLD"
  | "REJECTED";

export type DocStatus = "PENDING" | "UPLOADED" | "UNDER_REVIEW" | "APPROVED" | "REJECTED" | "EXPIRED";

const statusByOrder: Record<number, { status: StageStatus; updated?: string; next?: string }> = {
  1: { status: "COMPLETED", updated: "2026-11-02" },
  2: { status: "COMPLETED", updated: "2026-11-06" },
  3: { status: "COMPLETED", updated: "2026-11-12" },
  4: { status: "WAITING_FOR_AUTHORITY", updated: "2026-11-18", next: "No action needed. We’ll notify you when the Ministry of Economy responds." },
  5: { status: "WAITING_FOR_CLIENT", updated: "2026-11-24", next: "Sign the power of attorney, then obtain an apostille in the country of signature." },
};

export const sampleCase = {
  reference: "LI-MX-SAMPLE-0001",
  companyName: "Norte Labs",
  entityType: "S.A.P.I. de C.V.",
  packageName: "Premium",
  caseManager: "Sample Case Manager",
  openedAt: "2026-11-02",
  reviewFlags: ["apostille_required", "certified_translation", "rnie_registration"],
  stages: mexico.workflow.map((s) => ({
    ...s,
    status: statusByOrder[s.order]?.status ?? ("NOT_STARTED" as StageStatus),
    lastUpdate: statusByOrder[s.order]?.updated ?? null,
    nextAction: statusByOrder[s.order]?.next ?? null,
  })),
  shareholders: [
    { name: "Alex Ruiz (sample)", kind: "Individual", country: "Spain", pct: 60, legalRep: true },
    { name: "Mei Chen (sample)", kind: "Individual", country: "United States", pct: 40, legalRep: false },
  ],
};

export const sampleDocuments: { id: string; name: string; category: string; owner: string; status: DocStatus; uploadedAt: string | null; expiresOn: string | null; rejectionReason?: string }[] = [
  { id: "d1", name: "Passport", category: "identity", owner: "Alex Ruiz", status: "APPROVED", uploadedAt: "2026-11-03", expiresOn: "2031-04-11" },
  { id: "d2", name: "Passport", category: "identity", owner: "Mei Chen", status: "APPROVED", uploadedAt: "2026-11-03", expiresOn: "2029-09-30" },
  { id: "d3", name: "Proof of address", category: "proof_of_address", owner: "Alex Ruiz", status: "UNDER_REVIEW", uploadedAt: "2026-11-22", expiresOn: null },
  { id: "d4", name: "Proof of address", category: "proof_of_address", owner: "Mei Chen", status: "REJECTED", uploadedAt: "2026-11-20", expiresOn: null, rejectionReason: "Document is older than 3 months. Please upload a recent statement." },
  { id: "d5", name: "Home-country tax ID", category: "tax_id", owner: "Mei Chen", status: "UPLOADED", uploadedAt: "2026-11-25", expiresOn: null },
  { id: "d6", name: "Power of attorney", category: "power_of_attorney", owner: "Company", status: "PENDING", uploadedAt: null, expiresOn: null },
  { id: "d7", name: "Apostille — power of attorney", category: "power_of_attorney", owner: "Company", status: "PENDING", uploadedAt: null, expiresOn: null },
  { id: "d8", name: "Name authorization", category: "incorporation", owner: "Company", status: "PENDING", uploadedAt: null, expiresOn: null },
];

export const sampleAdminCases = [
  { ref: "LI-MX-SAMPLE-0001", company: "Norte Labs", customer: "Alex Ruiz", entity: "S.A.P.I. de C.V.", stage: "Power of Attorney", status: "WAITING_FOR_CLIENT" as StageStatus, manager: "Sample Manager A", provider: "Sample Notary 1", updated: "2026-11-24", attention: true },
  { ref: "LI-MX-SAMPLE-0002", company: "Bahía Foods", customer: "Jordan Blake", entity: "S. de R.L. de C.V.", stage: "Name Authorization", status: "WAITING_FOR_AUTHORITY" as StageStatus, manager: "Sample Manager B", provider: "—", updated: "2026-11-23", attention: false },
  { ref: "LI-MX-SAMPLE-0003", company: "Kite Analytics", customer: "Priya Nair", entity: "S.A. de C.V.", stage: "KYC Verification", status: "UNDER_REVIEW" as StageStatus, manager: "Sample Manager A", provider: "—", updated: "2026-11-27", attention: true },
  { ref: "LI-MX-SAMPLE-0004", company: "Solano Studio", customer: "Lucas Moreau", entity: "S.A.S.", stage: "Corporate Structure", status: "ON_HOLD" as StageStatus, manager: "Sample Manager C", provider: "—", updated: "2026-11-19", attention: true },
  { ref: "LI-MX-SAMPLE-0005", company: "Verde Logistics", customer: "Sam Okafor", entity: "S.A. de C.V.", stage: "Tax Registration", status: "IN_PROGRESS" as StageStatus, manager: "Sample Manager B", provider: "Sample Accountant 2", updated: "2026-11-26", attention: false },
  { ref: "LI-MX-SAMPLE-0006", company: "Atlas Robotics", customer: "Hana Sato", entity: "S.A.P.I. de C.V.", stage: "Company Activated", status: "COMPLETED" as StageStatus, manager: "Sample Manager C", provider: "Sample Notary 1", updated: "2026-11-15", attention: false },
];

export const sampleProviders = [
  { id: "p1", name: "Sample Notary 1", kind: "Notary", coverage: ["Mexico City"], status: "Verified", activeCases: 2, availability: "Accepting cases" },
  { id: "p2", name: "Sample Public Broker 1", kind: "Public broker", coverage: ["Nuevo León"], status: "Pending verification", activeCases: 0, availability: "—" },
  { id: "p3", name: "Sample Law Firm 1", kind: "Lawyer", coverage: ["Nationwide"], status: "Verified", activeCases: 3, availability: "Limited" },
  { id: "p4", name: "Sample Accountant 2", kind: "Accountant", coverage: ["Mexico City", "Jalisco"], status: "Verified", activeCases: 1, availability: "Accepting cases" },
  { id: "p5", name: "Sample Translator 1", kind: "Certified translator", coverage: ["Remote"], status: "Verified", activeCases: 2, availability: "Accepting cases" },
];

export const sampleKpis = {
  totalCustomers: 6,
  activeIncorporations: 5,
  pendingKyc: 1,
  companiesIncorporated: 1,
  pendingDocuments: 4,
  outstandingPaymentsMinor: 5990000,
  avgProcessingDays: null as number | null, // not enough completed sample cases to be meaningful
  revenueMinor: 15470000,
};
