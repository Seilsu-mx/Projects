import "server-only";
import { cache } from "react";
import { db } from "@/lib/db";
import { getMarket } from "@/config/markets";
import type { CompanyDraft } from "@/lib/domain/company-rules";

/** All customer data access is scoped by the authenticated user's id. */

export const getOrCreateCustomer = cache(async (userId: string) => {
  const existing = await db.customer.findUnique({ where: { userId }, include: { onboardingDraft: true } });
  if (existing) return existing;
  return db.customer.create({ data: { userId }, include: { onboardingDraft: true } });
});

export const getActiveCompany = cache(async (userId: string) => {
  const customer = await getOrCreateCustomer(userId);
  return db.company.findFirst({
    where: { customerId: customer.id },
    orderBy: { createdAt: "desc" },
    include: { shareholders: { orderBy: { createdAt: "asc" } } },
  });
});

export const getActiveCase = cache(async (userId: string) => {
  const company = await getActiveCompany(userId);
  if (!company) return null;
  const c = await db.incorporationCase.findFirst({
    where: { companyId: company.id },
    orderBy: { openedAt: "desc" },
    include: {
      stages: { include: { stage: true } },
      reviewFlags: { where: { resolvedAt: null } },
      caseManager: { select: { name: true } },
      // Only notes staff chose to share; internal notes never reach the customer.
      notes: { where: { internal: false }, orderBy: { createdAt: "desc" }, take: 20, select: { id: true, body: true, createdAt: true, author: { select: { name: true } } } },
    },
  });
  if (!c) return null;
  const market = getMarket(company.marketCode);
  const stages = c.stages
    .sort((a, b) => a.stage.order - b.stage.order)
    .map((cs) => {
      const def = market.workflow.find((w) => w.key === cs.stage.key);
      return {
        key: cs.stage.key,
        order: cs.stage.order,
        title: cs.stage.title,
        description: cs.stage.description,
        actor: (def?.actor ?? cs.stage.actor) as NonNullable<typeof def>["actor"],
        mode: (def?.mode ?? cs.stage.mode) as NonNullable<typeof def>["mode"],
        requiredDocuments: def?.requiredDocuments ?? [],
        indicativeTimeline: cs.estimatedTimeline ?? def?.indicativeTimeline ?? "—",
        requiresEvidence: cs.stage.requiresEvidence,
        status: cs.status,
        lastUpdate: cs.updatedAt.toISOString(),
        nextAction: cs.nextAction,
      };
    });
  return { ...c, company, market, stagesView: stages };
});

export const getDocuments = cache(async (userId: string) => {
  const company = await getActiveCompany(userId);
  if (!company) return [];
  return db.document.findMany({
    where: { companyId: company.id },
    orderBy: [{ category: "asc" }, { createdAt: "asc" }],
    include: { shareholder: { select: { fullName: true } } },
  });
});

/** Rebuild the builder state from persisted rows. */
export function companyToDraft(company: NonNullable<Awaited<ReturnType<typeof getActiveCompany>>>): CompanyDraft {
  const legalRep = company.shareholders.find((s) => s.isLegalRep);
  return {
    entity: company.entityTypeCode ?? "",
    holders: company.shareholders.length
      ? company.shareholders.map((s) => ({ id: s.id, kind: s.kind as "INDIVIDUAL" | "CORPORATE", name: s.fullName, country: s.residenceCountry ?? "", pct: s.ownershipBps / 100 }))
      : [{ id: "h1", kind: "INDIVIDUAL", name: "", country: "", pct: 100 }],
    capital: company.initialCapitalMinor ? String(company.initialCapitalMinor / BigInt(100)) : "",
    currency: (company.capitalCurrency as "MXN" | "USD") ?? "MXN",
    admin: (company.administration as "SOLE_ADMINISTRATOR" | "BOARD") ?? "SOLE_ADMINISTRATOR",
    legalRep: legalRep ? legalRep.id : company.localLegalRep ? "local" : "",
    activity: company.businessActivity ?? "",
    services: company.additionalServices,
    names: company.namePreferences,
  };
}
