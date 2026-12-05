import "server-only";
import type { Prisma, StageStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { STAFF_ROLES } from "@/lib/auth/rbac";

/**
 * Admin data loaders. Every loader is scoped to one market (the URL prefix,
 * ADR-014). Callers must check permissions first (src/server/guards.ts).
 */

export const OPEN_CASE_STATUSES = ["OPEN", "ON_HOLD"];
const ATTENTION_STAGE: StageStatus[] = ["WAITING_FOR_CLIENT", "ON_HOLD", "REJECTED", "UNDER_REVIEW"];

const caseListInclude = {
  company: { include: { customer: { include: { user: { select: { name: true, email: true } } } } } },
  caseManager: { select: { name: true, email: true } },
  stages: { include: { stage: true } },
  assignments: { where: { releasedAt: null }, include: { provider: { select: { name: true } } } },
  reviewFlags: { where: { resolvedAt: null }, select: { id: true } },
} satisfies Prisma.IncorporationCaseInclude;

export type CaseRow = Prisma.IncorporationCaseGetPayload<{ include: typeof caseListInclude }> & {
  currentStageTitle: string;
  currentStageStatus: StageStatus;
  pendingDocuments: number;
  attention: string[];
};

async function decorate(cases: Prisma.IncorporationCaseGetPayload<{ include: typeof caseListInclude }>[]): Promise<CaseRow[]> {
  const companyIds = [...new Set(cases.map((c) => c.companyId))];
  const pending = companyIds.length
    ? await db.document.groupBy({ by: ["companyId"], where: { companyId: { in: companyIds }, status: { in: ["UPLOADED", "UNDER_REVIEW"] } }, _count: true })
    : [];
  const pendingBy = new Map(pending.map((p) => [p.companyId, p._count]));
  return cases.map((c) => {
    const ordered = [...c.stages].sort((a, b) => a.stage.order - b.stage.order);
    const current = ordered.find((s) => s.stage.key === c.currentStage) ?? ordered.find((s) => s.status !== "COMPLETED") ?? ordered.at(-1);
    const pendingDocuments = pendingBy.get(c.companyId) ?? 0;
    const attention: string[] = [];
    if (pendingDocuments) attention.push(`${pendingDocuments} document${pendingDocuments > 1 ? "s" : ""} to review`);
    if (c.reviewFlags.length) attention.push(`${c.reviewFlags.length} review flag${c.reviewFlags.length > 1 ? "s" : ""}`);
    if (!c.caseManagerId && c.status === "OPEN") attention.push("No case manager");
    if (current && ATTENTION_STAGE.includes(current.status) && current.status !== "WAITING_FOR_CLIENT") attention.push(`Stage ${current.status.toLowerCase().replaceAll("_", " ")}`);
    return {
      ...c,
      currentStageTitle: current?.stage.title ?? "—",
      currentStageStatus: current?.status ?? "NOT_STARTED",
      pendingDocuments,
      attention,
    };
  });
}

export async function listCases(marketCode: string, opts: { q?: string; status?: string } = {}) {
  const q = opts.q?.trim();
  const where: Prisma.IncorporationCaseWhereInput = {
    company: { marketCode },
    ...(opts.status && opts.status !== "ALL" ? { status: opts.status } : {}),
    ...(q
      ? {
          OR: [
            { reference: { contains: q, mode: "insensitive" } },
            { company: { approvedName: { contains: q, mode: "insensitive" } } },
            { company: { namePreferences: { has: q } } },
            { company: { customer: { legalName: { contains: q, mode: "insensitive" } } } },
            { company: { customer: { user: { email: { contains: q, mode: "insensitive" } } } } },
            { company: { customer: { user: { name: { contains: q, mode: "insensitive" } } } } },
          ],
        }
      : {}),
  };
  const rows = await db.incorporationCase.findMany({ where, include: caseListInclude, orderBy: { openedAt: "desc" }, take: 200 });
  return decorate(rows);
}

export async function getOverview(marketCode: string) {
  const inMarket = { company: { marketCode } };
  const [customers, active, completed, pendingKyc, pendingDocs, outstanding, revenue, completedCases, openCases] = await Promise.all([
    db.customer.count({ where: { companies: { some: { marketCode } } } }),
    db.incorporationCase.count({ where: { ...inMarket, status: { in: OPEN_CASE_STATUSES } } }),
    db.company.count({ where: { marketCode, status: "INCORPORATED" } }),
    db.customer.count({ where: { companies: { some: { marketCode } }, kycStatus: { notIn: ["VERIFIED"] } } }),
    db.document.count({ where: { company: { marketCode }, status: { in: ["UPLOADED", "UNDER_REVIEW"] } } }),
    db.orderLine.aggregate({ where: { order: { status: "PENDING_PAYMENT", customer: { companies: { some: { marketCode } } } } }, _sum: { amountMinor: true } }),
    db.payment.aggregate({ where: { status: "SUCCEEDED", order: { customer: { companies: { some: { marketCode } } } } }, _sum: { amountMinor: true } }),
    db.incorporationCase.findMany({ where: { ...inMarket, status: "COMPLETED", completedAt: { not: null } }, select: { openedAt: true, completedAt: true } }),
    listCases(marketCode, { status: "OPEN" }),
  ]);
  const avgDays = completedCases.length
    ? Math.round(completedCases.reduce((s, c) => s + (c.completedAt!.getTime() - c.openedAt.getTime()), 0) / completedCases.length / 86_400_000)
    : null;
  return {
    customers,
    active,
    completed,
    pendingKyc,
    pendingDocs,
    outstandingMinor: outstanding._sum.amountMinor ?? 0,
    revenueMinor: revenue._sum.amountMinor ?? 0,
    avgDays,
    attention: openCases.filter((c) => c.attention.length),
  };
}

export async function getCaseDetail(id: string, marketCode: string) {
  const c = await db.incorporationCase.findFirst({
    where: { id, company: { marketCode } },
    include: {
      company: {
        include: {
          customer: { include: { user: { select: { id: true, name: true, email: true } } } },
          shareholders: { orderBy: { createdAt: "asc" } },
          documents: { orderBy: [{ category: "asc" }, { createdAt: "asc" }], include: { shareholder: { select: { fullName: true } } } },
        },
      },
      caseManager: { select: { id: true, name: true, email: true } },
      stages: { include: { stage: true } },
      notes: { orderBy: { createdAt: "desc" }, include: { author: { select: { name: true, email: true } } } },
      events: { orderBy: { createdAt: "desc" }, take: 60 },
      reviewFlags: { orderBy: { resolvedAt: { sort: "asc", nulls: "first" } } },
      assignments: { orderBy: { assignedAt: "desc" }, include: { provider: true } },
    },
  });
  if (!c) return null;
  c.stages.sort((a, b) => a.stage.order - b.stage.order);
  const actorIds = [...new Set(c.events.map((e) => e.actorId).filter(Boolean) as string[])];
  const actors = actorIds.length ? await db.user.findMany({ where: { id: { in: actorIds } }, select: { id: true, name: true, email: true, role: true } }) : [];
  return { ...c, actors: new Map(actors.map((a) => [a.id, a])) };
}

export async function listReviewQueue(marketCode: string) {
  return db.document.findMany({
    where: { company: { marketCode }, status: { in: ["UPLOADED", "UNDER_REVIEW"] } },
    orderBy: { uploadedAt: "asc" },
    include: {
      shareholder: { select: { fullName: true } },
      company: { include: { customer: { select: { legalName: true, user: { select: { name: true, email: true } } } }, cases: { select: { id: true, reference: true }, orderBy: { openedAt: "desc" }, take: 1 } } },
    },
  });
}

export async function listRecentReviews(marketCode: string) {
  return db.documentReview.findMany({
    where: { document: { company: { marketCode } } },
    orderBy: { createdAt: "desc" },
    take: 15,
    include: { document: { select: { label: true, company: { select: { cases: { select: { reference: true }, take: 1 } } } } }, reviewer: { select: { name: true, email: true } } },
  });
}

export async function listProviders(marketCode: string) {
  return db.provider.findMany({
    where: { marketCode },
    orderBy: [{ active: "desc" }, { name: "asc" }],
    include: { _count: { select: { assignments: { where: { releasedAt: null } } } } },
  });
}

export async function listCustomers(marketCode: string) {
  return db.customer.findMany({
    where: { OR: [{ companies: { some: { marketCode } } }, { companies: { none: {} } }] },
    orderBy: { createdAt: "desc" },
    take: 200,
    include: {
      user: { select: { name: true, email: true, emailVerified: true, createdAt: true } },
      companies: { where: { marketCode }, include: { cases: { select: { id: true, reference: true, status: true }, orderBy: { openedAt: "desc" }, take: 1 } } },
    },
  });
}

export async function listStaff() {
  return db.user.findMany({ where: { role: { in: STAFF_ROLES } }, orderBy: [{ role: "asc" }, { name: "asc" }], select: { id: true, name: true, email: true, role: true, lastLoginAt: true, disabledAt: true } });
}

export async function getPricingForAdmin(marketCode: string) {
  const [packages, estimates] = await Promise.all([
    db.pricingPackage.findMany({ where: { marketCode }, include: { prices: { where: { kind: "SERVICE_FEE" } } } }),
    db.priceComponent.findMany({ where: { marketCode, packageId: null }, orderBy: [{ sortOrder: "asc" }, { currency: "asc" }] }),
  ]);
  const order = ["BASIC", "PROFESSIONAL", "PREMIUM"];
  packages.sort((a, b) => (order.indexOf(a.code) + 1 || 99) - (order.indexOf(b.code) + 1 || 99));
  return { packages, estimates };
}
