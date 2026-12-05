"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { FeeKind, Prisma, StageStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { integrations } from "@/lib/integrations";
import { can, isStaff, ROLES, type Permission, type Role } from "@/lib/auth/rbac";
import { siteConfig } from "@/config/site";
import { audit } from "@/server/audit";
import { currentUserOrNull } from "@/server/guards";
import { mpath, requestMarket } from "@/server/market";
import { readUpload } from "@/server/uploads";
import { PROVIDER_KINDS } from "@/lib/domain/providers";

/**
 * Admin mutations (Phase 3). Every action:
 *  1. re-checks the caller's permission server-side (UI checks are cosmetic),
 *  2. scopes the record to the market in the URL,
 *  3. writes an AuditLog entry, and a CaseEvent when a case is affected.
 */

export type AdminResult = { ok: boolean; message?: string };

type Staff = NonNullable<Awaited<ReturnType<typeof currentUserOrNull>>>;

async function staffWith(permission: Permission): Promise<Staff | null> {
  const user = await currentUserOrNull();
  if (!user || !isStaff(user.role) || !can(user.role, permission)) return null;
  return user;
}

const DENIED: AdminResult = { ok: false, message: "Your role can’t make this change, or your session has ended." };

async function refresh() {
  revalidatePath(await mpath("/admin"), "layout");
  revalidatePath(await mpath("/app"), "layout");
}

function failure(scope: string, err: unknown): AdminResult {
  const code = (err as { code?: string })?.code ?? (err as Error)?.name ?? "UNKNOWN";
  console.error(`[admin:${scope}] failed (${code})`, err);
  return { ok: false, message: `That didn’t save. Please try again. (Error ${code})` };
}

function wrap<A extends unknown[]>(scope: string, fn: (...args: A) => Promise<AdminResult>) {
  return async (...args: A): Promise<AdminResult> => {
    try {
      return await fn(...args);
    } catch (err) {
      return failure(scope, err);
    }
  };
}

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

async function caseInMarket(caseId: string) {
  const market = await requestMarket();
  return db.incorporationCase.findFirst({ where: { id: caseId, company: { marketCode: market.code } }, include: { company: true } });
}

/** First stage that isn't completed, by workflow order. */
async function recomputeCurrentStage(tx: Prisma.TransactionClient, caseId: string) {
  const stages = await tx.caseStage.findMany({ where: { caseId }, include: { stage: true } });
  stages.sort((a, b) => a.stage.order - b.stage.order);
  const next = stages.find((s) => s.status !== "COMPLETED");
  await tx.incorporationCase.update({ where: { id: caseId }, data: { currentStage: next?.stage.key ?? stages.at(-1)?.stage.key ?? null } });
}

/* ───────────────────────── Stages (evidence-gated) ───────────────────────── */

const STAGE_STATUSES = ["NOT_STARTED", "PENDING", "IN_PROGRESS", "UNDER_REVIEW", "WAITING_FOR_CLIENT", "WAITING_FOR_AUTHORITY", "COMPLETED", "ON_HOLD", "REJECTED"] as const;

const stageSchema = z.object({
  caseStageId: z.string().min(1),
  status: z.enum(STAGE_STATUSES),
  nextAction: z.string().max(500),
  estimatedTimeline: z.string().max(120),
  responsibleParty: z.string().max(120),
  evidenceDocumentId: z.string().max(60),
});

async function updateStageImpl(_: AdminResult, fd: FormData): Promise<AdminResult> {
  const user = await staffWith("cases:write");
  if (!user) return DENIED;
  const parsed = stageSchema.safeParse(Object.fromEntries([...fd.entries()].map(([k, v]) => [k, String(v).trim()])));
  if (!parsed.success) return { ok: false, message: "Some values are invalid." };
  const d = parsed.data;
  const market = await requestMarket();
  const cs = await db.caseStage.findFirst({ where: { id: d.caseStageId, case: { company: { marketCode: market.code } } }, include: { stage: true, case: true } });
  if (!cs) return { ok: false, message: "Stage not found." };
  if (cs.case.status === "CANCELLED") return { ok: false, message: "This case is cancelled. Reopen it before updating stages." };

  let evidenceId: string | null = d.evidenceDocumentId || cs.evidenceDocumentId;
  if (evidenceId) {
    const ev = await db.document.findFirst({ where: { id: evidenceId, companyId: cs.case.companyId } });
    if (!ev) return { ok: false, message: "The selected evidence document doesn’t belong to this case." };
    if (d.status === "COMPLETED" && ev.status !== "APPROVED") return { ok: false, message: "Evidence must be an approved document. Review it first." };
  }
  // Evidence gate (ADR-015): government and notarial stages can't be completed without a document on file.
  if (d.status === "COMPLETED" && cs.stage.requiresEvidence && !evidenceId) {
    return { ok: false, message: `“${cs.stage.title}” needs documentary evidence before it can be completed. Upload or select an approved document.` };
  }
  if (d.status !== "COMPLETED" && !d.evidenceDocumentId) evidenceId = cs.evidenceDocumentId;

  await db.$transaction(async (tx) => {
    await tx.caseStage.update({
      where: { id: cs.id },
      data: {
        status: d.status as StageStatus,
        nextAction: d.nextAction || null,
        estimatedTimeline: d.estimatedTimeline || null,
        responsibleParty: d.responsibleParty || null,
        evidenceDocumentId: evidenceId,
        updatedById: user.id,
        completedAt: d.status === "COMPLETED" ? cs.completedAt ?? new Date() : null,
      },
    });
    await recomputeCurrentStage(tx, cs.caseId);
    await tx.caseEvent.create({
      data: { caseId: cs.caseId, type: "stage.updated", actorId: user.id, payload: { stage: cs.stage.key, title: cs.stage.title, from: cs.status, to: d.status, evidenceDocumentId: evidenceId } },
    });
  });
  await audit({ actorId: user.id, action: "case.stage.update", entityType: "CaseStage", entityId: cs.id, metadata: { caseId: cs.caseId, stage: cs.stage.key, from: cs.status, to: d.status } });
  await refresh();
  return { ok: true, message: `${cs.stage.title} updated.` };
}

async function uploadStageEvidenceImpl(_: AdminResult, fd: FormData): Promise<AdminResult> {
  const user = await staffWith("cases:write");
  if (!user) return DENIED;
  const theCase = await caseInMarket(str(fd, "caseId"));
  if (!theCase) return { ok: false, message: "Case not found." };
  const stageKey = str(fd, "stageKey");
  const stage = await db.workflowStage.findFirst({ where: { key: stageKey, marketCode: theCase.company.marketCode } });
  if (!stage) return { ok: false, message: "Choose a stage." };
  const label = str(fd, "label").slice(0, 120) || `${stage.title} evidence`;
  const upload = await readUpload(fd.get("file"));
  if (!upload.ok) return upload;

  const doc = await db.document.create({
    data: { companyId: theCase.companyId, category: "evidence", label, stageKey, uploadedById: user.id, status: "APPROVED" },
  });
  const key = `cases/${theCase.id}/evidence/${doc.id}/${randomUUID()}`;
  await integrations.storage.put({ key, body: upload.buf, contentType: upload.type });
  await db.$transaction([
    db.document.update({ where: { id: doc.id }, data: { storageKey: key, mimeType: upload.type, sizeBytes: upload.buf.length, sha256: upload.sha256, originalName: upload.name, uploadedAt: new Date() } }),
    db.documentReview.create({ data: { documentId: doc.id, reviewerId: user.id, decision: "APPROVED", reason: "Uploaded by staff as stage evidence." } }),
    db.caseEvent.create({ data: { caseId: theCase.id, type: "evidence.uploaded", actorId: user.id, payload: { stage: stageKey, documentId: doc.id, label } } }),
  ]);
  await audit({ actorId: user.id, action: "document.evidence.upload", entityType: "Document", entityId: doc.id, metadata: { caseId: theCase.id, stage: stageKey } });
  await refresh();
  return { ok: true, message: "Evidence uploaded. Select it on the stage to complete it." };
}

/* ───────────────────────── Case management ───────────────────────── */

async function addNoteImpl(_: AdminResult, fd: FormData): Promise<AdminResult> {
  const user = await staffWith("cases:write");
  if (!user) return DENIED;
  const theCase = await caseInMarket(str(fd, "caseId"));
  if (!theCase) return { ok: false, message: "Case not found." };
  const body = str(fd, "body").slice(0, 4000);
  if (body.length < 2) return { ok: false, message: "Write a note first." };
  const internal = str(fd, "visibility") !== "customer";
  const note = await db.caseNote.create({ data: { caseId: theCase.id, authorId: user.id, body, internal } });
  await db.caseEvent.create({ data: { caseId: theCase.id, type: internal ? "note.internal" : "note.customer", actorId: user.id, payload: { noteId: note.id } } });
  await audit({ actorId: user.id, action: "case.note.add", entityType: "IncorporationCase", entityId: theCase.id, metadata: { internal } });
  await refresh();
  return { ok: true, message: internal ? "Internal note added." : "Update shared with the customer." };
}

async function assignManagerImpl(_: AdminResult, fd: FormData): Promise<AdminResult> {
  const user = await staffWith("cases:write");
  if (!user) return DENIED;
  const theCase = await caseInMarket(str(fd, "caseId"));
  if (!theCase) return { ok: false, message: "Case not found." };
  const managerId = str(fd, "managerId") || null;
  if (managerId) {
    const m = await db.user.findUnique({ where: { id: managerId }, select: { role: true, disabledAt: true } });
    if (!m || !isStaff(m.role as Role) || m.disabledAt) return { ok: false, message: "Case managers must be active staff." };
  }
  await db.incorporationCase.update({ where: { id: theCase.id }, data: { caseManagerId: managerId } });
  await db.caseEvent.create({ data: { caseId: theCase.id, type: "case.manager.assigned", actorId: user.id, payload: { managerId } } });
  await audit({ actorId: user.id, action: "case.manager.assign", entityType: "IncorporationCase", entityId: theCase.id, metadata: { managerId } });
  await refresh();
  return { ok: true, message: managerId ? "Case manager assigned." : "Case manager removed." };
}

async function setCaseStatusImpl(_: AdminResult, fd: FormData): Promise<AdminResult> {
  const user = await staffWith("cases:write");
  if (!user) return DENIED;
  const theCase = await caseInMarket(str(fd, "caseId"));
  if (!theCase) return { ok: false, message: "Case not found." };
  const status = str(fd, "status");
  if (!["OPEN", "ON_HOLD", "COMPLETED", "CANCELLED"].includes(status)) return { ok: false, message: "Invalid status." };
  const reason = str(fd, "reason").slice(0, 500);
  if ((status === "ON_HOLD" || status === "CANCELLED") && reason.length < 5) return { ok: false, message: "Give a reason (it’s kept in the activity log)." };
  if (status === "COMPLETED") {
    const open = await db.caseStage.count({ where: { caseId: theCase.id, status: { not: "COMPLETED" } } });
    if (open) return { ok: false, message: `${open} stage${open > 1 ? "s are" : " is"} not completed yet.` };
  }
  await db.$transaction([
    db.incorporationCase.update({ where: { id: theCase.id }, data: { status, completedAt: status === "COMPLETED" ? new Date() : null } }),
    ...(status === "COMPLETED" ? [db.company.update({ where: { id: theCase.companyId }, data: { status: "INCORPORATED" } })] : []),
    db.caseEvent.create({ data: { caseId: theCase.id, type: "case.status", actorId: user.id, payload: { from: theCase.status, to: status, reason: reason || null } } }),
  ]);
  await audit({ actorId: user.id, action: "case.status.change", entityType: "IncorporationCase", entityId: theCase.id, metadata: { from: theCase.status, to: status } });
  await refresh();
  return { ok: true, message: "Case status updated." };
}

async function resolveFlagImpl(_: AdminResult, fd: FormData): Promise<AdminResult> {
  const user = await staffWith("cases:write");
  if (!user) return DENIED;
  const market = await requestMarket();
  const flag = await db.caseReviewFlag.findFirst({ where: { id: str(fd, "flagId"), case: { company: { marketCode: market.code } } } });
  if (!flag) return { ok: false, message: "Flag not found." };
  const note = str(fd, "note").slice(0, 500);
  if (note.length < 5) return { ok: false, message: "Explain how it was resolved." };
  await db.caseReviewFlag.update({ where: { id: flag.id }, data: { resolvedAt: new Date(), note } });
  await db.caseEvent.create({ data: { caseId: flag.caseId, type: "flag.resolved", actorId: user.id, payload: { key: flag.key, note } } });
  await audit({ actorId: user.id, action: "case.flag.resolve", entityType: "CaseReviewFlag", entityId: flag.id });
  await refresh();
  return { ok: true, message: "Flag resolved." };
}

async function setKycStatusImpl(_: AdminResult, fd: FormData): Promise<AdminResult> {
  const user = await staffWith("cases:write");
  if (!user) return DENIED;
  const theCase = await caseInMarket(str(fd, "caseId"));
  if (!theCase) return { ok: false, message: "Case not found." };
  const status = str(fd, "kycStatus");
  if (!["NOT_STARTED", "IN_REVIEW", "VERIFIED", "REJECTED"].includes(status)) return { ok: false, message: "Invalid KYC status." };
  if (status === "VERIFIED") {
    const missing = await db.document.count({ where: { companyId: theCase.companyId, category: { in: ["identity", "proof_of_address"] }, status: { not: "APPROVED" } } });
    if (missing) return { ok: false, message: `Approve every identity and proof-of-address document first (${missing} pending).` };
  }
  await db.customer.update({ where: { id: theCase.company.customerId }, data: { kycStatus: status } });
  await db.caseEvent.create({ data: { caseId: theCase.id, type: "kyc.status", actorId: user.id, payload: { to: status } } });
  await audit({ actorId: user.id, action: "customer.kyc.update", entityType: "Customer", entityId: theCase.company.customerId, metadata: { to: status } });
  await refresh();
  return { ok: true, message: "KYC status updated." };
}

async function assignProviderImpl(_: AdminResult, fd: FormData): Promise<AdminResult> {
  const user = await staffWith("cases:write");
  if (!user) return DENIED;
  const theCase = await caseInMarket(str(fd, "caseId"));
  if (!theCase) return { ok: false, message: "Case not found." };
  const provider = await db.provider.findFirst({ where: { id: str(fd, "providerId"), marketCode: theCase.company.marketCode } });
  if (!provider) return { ok: false, message: "Choose a provider." };
  if (!provider.active || !provider.verifiedAt) return { ok: false, message: "Only verified, active providers can be assigned." };
  const role = str(fd, "role").slice(0, 60) || provider.kind;
  const a = await db.providerAssignment.create({ data: { caseId: theCase.id, providerId: provider.id, role } });
  await db.caseEvent.create({ data: { caseId: theCase.id, type: "provider.assigned", actorId: user.id, payload: { providerId: provider.id, name: provider.name, role } } });
  await audit({ actorId: user.id, action: "case.provider.assign", entityType: "ProviderAssignment", entityId: a.id });
  await refresh();
  return { ok: true, message: `${provider.name} assigned.` };
}

async function releaseProviderImpl(_: AdminResult, fd: FormData): Promise<AdminResult> {
  const user = await staffWith("cases:write");
  if (!user) return DENIED;
  const market = await requestMarket();
  const a = await db.providerAssignment.findFirst({ where: { id: str(fd, "assignmentId"), releasedAt: null, case: { company: { marketCode: market.code } } }, include: { provider: true } });
  if (!a) return { ok: false, message: "Assignment not found." };
  await db.providerAssignment.update({ where: { id: a.id }, data: { releasedAt: new Date() } });
  await db.caseEvent.create({ data: { caseId: a.caseId, type: "provider.released", actorId: user.id, payload: { providerId: a.providerId, name: a.provider.name } } });
  await audit({ actorId: user.id, action: "case.provider.release", entityType: "ProviderAssignment", entityId: a.id });
  await refresh();
  return { ok: true, message: "Provider released from the case." };
}

/* ───────────────────────── Document review ───────────────────────── */

async function reviewDocumentImpl(_: AdminResult, fd: FormData): Promise<AdminResult> {
  const user = await staffWith("documents:review");
  if (!user) return DENIED;
  const market = await requestMarket();
  const decision = str(fd, "decision");
  const reason = str(fd, "reason").slice(0, 500);
  if (decision !== "APPROVED" && decision !== "REJECTED") return { ok: false, message: "Choose approve or reject." };
  if (decision === "REJECTED" && reason.length < 5) return { ok: false, message: "Tell the customer why (at least a few words). They’ll see this reason." };
  const doc = await db.document.findFirst({
    where: { id: str(fd, "documentId"), company: { marketCode: market.code } },
    include: { company: { include: { customer: { include: { user: { select: { email: true, name: true } } } }, cases: { orderBy: { openedAt: "desc" }, take: 1 } } } },
  });
  if (!doc || !doc.company) return { ok: false, message: "Document not found." };
  if (!doc.storageKey || !["UPLOADED", "UNDER_REVIEW"].includes(doc.status)) return { ok: false, message: "This document isn’t waiting for review." };

  const theCase = doc.company.cases[0];
  await db.$transaction([
    db.document.update({
      where: { id: doc.id },
      data: decision === "APPROVED" ? { status: "APPROVED", rejectionReason: null } : { status: "REJECTED", rejectionReason: reason, replacementRequestedAt: new Date() },
    }),
    db.documentReview.create({ data: { documentId: doc.id, reviewerId: user.id, decision, reason: reason || null } }),
    ...(theCase ? [db.caseEvent.create({ data: { caseId: theCase.id, type: decision === "APPROVED" ? "document.approved" : "document.rejected", actorId: user.id, payload: { documentId: doc.id, label: doc.label, reason: reason || null } } })] : []),
  ]);
  await audit({ actorId: user.id, action: decision === "APPROVED" ? "document.approve" : "document.reject", entityType: "Document", entityId: doc.id });

  if (decision === "REJECTED") {
    // Email provider is MOCK until Phase 4 (Resend): logged to the server console.
    const to = doc.company.customer.user.email;
    await integrations.email.send({
      to,
      subject: `Action needed: replace “${doc.label}”`,
      text: `We couldn’t accept “${doc.label}”.\n\nReason: ${reason}\n\nPlease upload a replacement: ${siteConfig.url}${await mpath("/app/documents")}\n\n— ${siteConfig.name}`,
    });
  }
  await refresh();
  return { ok: true, message: decision === "APPROVED" ? `“${doc.label}” approved.` : `“${doc.label}” rejected. The customer was asked for a replacement.` };
}

/* ───────────────────────── Providers ───────────────────────── */

const providerSchema = z.object({
  id: z.string().max(60),
  kind: z.enum(PROVIDER_KINDS),
  name: z.string().min(2, "Name the provider.").max(160),
  coverage: z.string().max(400),
  email: z.union([z.literal(""), z.email("Enter a valid email.")]),
  phone: z.string().max(40),
  website: z.string().max(200),
  license: z.string().max(200),
  availability: z.string().max(200),
  notes: z.string().max(2000),
});

async function saveProviderImpl(_: AdminResult, fd: FormData): Promise<AdminResult> {
  const user = await staffWith("providers:manage");
  if (!user) return DENIED;
  const parsed = providerSchema.safeParse(Object.fromEntries(Object.keys(providerSchema.shape).map((k) => [k, str(fd, k)])));
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Some values are invalid." };
  const d = parsed.data;
  const market = await requestMarket();
  const data = {
    kind: d.kind,
    name: d.name,
    coverage: d.coverage.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 40),
    contact: { email: d.email || null, phone: d.phone || null, website: d.website || null },
    credentials: { license: d.license || null },
    availability: d.availability || null,
    notes: d.notes || null,
  };
  if (d.id) {
    const existing = await db.provider.findFirst({ where: { id: d.id, marketCode: market.code } });
    if (!existing) return { ok: false, message: "Provider not found." };
    const credsChanged = JSON.stringify(existing.credentials ?? {}) !== JSON.stringify(data.credentials) || existing.kind !== d.kind;
    // Changing credentials or the provider type voids the verification: Legal must check again.
    await db.provider.update({ where: { id: d.id }, data: { ...data, ...(credsChanged && existing.verifiedAt ? { verifiedAt: null, verifiedById: null, active: false } : {}) } });
    await audit({ actorId: user.id, action: "provider.update", entityType: "Provider", entityId: d.id, metadata: { credentialsChanged: credsChanged } });
    await refresh();
    return { ok: true, message: credsChanged && existing.verifiedAt ? "Saved. Credentials changed, so the provider needs verification again." : "Provider saved." };
  }
  const p = await db.provider.create({ data: { ...data, marketCode: market.code, active: false } });
  await audit({ actorId: user.id, action: "provider.create", entityType: "Provider", entityId: p.id });
  await refresh();
  return { ok: true, message: "Provider added. Legal verifies credentials before it can be activated." };
}

async function verifyProviderImpl(_: AdminResult, fd: FormData): Promise<AdminResult> {
  const user = await staffWith("providers:verify");
  if (!user) return DENIED;
  const market = await requestMarket();
  const p = await db.provider.findFirst({ where: { id: str(fd, "providerId"), marketCode: market.code } });
  if (!p) return { ok: false, message: "Provider not found." };
  const license = (p.credentials as { license?: string | null } | null)?.license;
  if (!license) return { ok: false, message: "Add the license or registration number before verifying." };
  const revoke = str(fd, "revoke") === "1";
  await db.provider.update({ where: { id: p.id }, data: revoke ? { verifiedAt: null, verifiedById: null, active: false } : { verifiedAt: new Date(), verifiedById: user.id } });
  await audit({ actorId: user.id, action: revoke ? "provider.verification.revoke" : "provider.verify", entityType: "Provider", entityId: p.id });
  await refresh();
  return { ok: true, message: revoke ? "Verification revoked and provider deactivated." : "Credentials verified." };
}

async function setProviderActiveImpl(_: AdminResult, fd: FormData): Promise<AdminResult> {
  const user = await staffWith("providers:manage");
  if (!user) return DENIED;
  const market = await requestMarket();
  const p = await db.provider.findFirst({ where: { id: str(fd, "providerId"), marketCode: market.code } });
  if (!p) return { ok: false, message: "Provider not found." };
  const active = str(fd, "active") === "1";
  if (active && !p.verifiedAt) return { ok: false, message: "Legal must verify credentials before activation." };
  await db.provider.update({ where: { id: p.id }, data: { active } });
  await audit({ actorId: user.id, action: active ? "provider.activate" : "provider.deactivate", entityType: "Provider", entityId: p.id });
  await refresh();
  return { ok: true, message: active ? "Provider activated." : "Provider deactivated." };
}

/* ───────────────────────── Pricing editor ───────────────────────── */

const CURRENCIES = ["MXN", "USD"] as const;
/** "24,900.50" → 2490050 minor units. Empty → null. */
function toMinor(v: string): number | null | "invalid" {
  const clean = v.replace(/[,\s$]/g, "");
  if (!clean) return null;
  if (!/^\d+(\.\d{1,2})?$/.test(clean)) return "invalid";
  return Math.round(Number(clean) * 100);
}

async function revalidatePricing() {
  revalidatePath(await mpath("/pricing"));
  await refresh();
}

async function savePackageImpl(_: AdminResult, fd: FormData): Promise<AdminResult> {
  const user = await staffWith("pricing:manage");
  if (!user) return DENIED;
  const market = await requestMarket();
  const pkg = await db.pricingPackage.findFirst({ where: { id: str(fd, "packageId"), marketCode: market.code }, include: { prices: { where: { kind: "SERVICE_FEE" } } } });
  if (!pkg) return { ok: false, message: "Package not found." };
  const name = str(fd, "name").slice(0, 60);
  const summary = str(fd, "summary").slice(0, 240);
  const includes = str(fd, "includes").split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 20);
  if (name.length < 2 || summary.length < 5 || !includes.length) return { ok: false, message: "Name, summary and at least one included item are required." };
  const fees: Record<string, number> = {};
  for (const c of CURRENCIES) {
    const v = toMinor(str(fd, `fee_${c}`));
    if (v === "invalid") return { ok: false, message: `Enter the ${c} fee as a number, e.g. 24900.` };
    if (v != null) fees[c] = v;
  }
  if (!fees[market.defaultCurrency]) return { ok: false, message: `A ${market.defaultCurrency} service fee is required.` };

  const before = Object.fromEntries(pkg.prices.map((p) => [p.currency, p.amountMinor]));
  await db.$transaction(async (tx) => {
    await tx.pricingPackage.update({
      where: { id: pkg.id },
      data: { name, summary, includes, footnote: str(fd, "footnote").slice(0, 300) || null, featured: fd.get("featured") === "on", active: fd.get("active") === "on" },
    });
    if (fd.get("featured") === "on") await tx.pricingPackage.updateMany({ where: { marketCode: market.code, id: { not: pkg.id } }, data: { featured: false } });
    for (const c of CURRENCIES) {
      const existing = pkg.prices.find((p) => p.currency === c);
      if (fees[c] == null) {
        if (existing) await tx.priceComponent.delete({ where: { id: existing.id } });
      } else if (existing) await tx.priceComponent.update({ where: { id: existing.id }, data: { amountMinor: fees[c] } });
      else await tx.priceComponent.create({ data: { packageId: pkg.id, kind: "SERVICE_FEE", label: `${siteConfig.name} service fee`, currency: c, amountMinor: fees[c] } });
    }
  });
  await audit({ actorId: user.id, action: "pricing.package.update", entityType: "PricingPackage", entityId: pkg.id, metadata: { before, after: fees } });
  await revalidatePricing();
  return { ok: true, message: `${name} saved. The public pricing page is updated.` };
}

const ESTIMATE_KINDS: FeeKind[] = ["NOTARIAL_FEE", "GOVERNMENT_FEE", "TRANSLATION", "APOSTILLE", "THIRD_PARTY_PROFESSIONAL"];

async function saveEstimateImpl(_: AdminResult, fd: FormData): Promise<AdminResult> {
  const user = await staffWith("pricing:manage");
  if (!user) return DENIED;
  const market = await requestMarket();
  const kind = str(fd, "kind") as FeeKind;
  if (!ESTIMATE_KINDS.includes(kind)) return { ok: false, message: "Unknown fee type." };
  const label = str(fd, "label").slice(0, 80);
  const description = str(fd, "description").slice(0, 300);
  const per = str(fd, "per");
  if (label.length < 2) return { ok: false, message: "Give the fee a name." };
  if (!["case", "document", "foreign_shareholder"].includes(per)) return { ok: false, message: "Choose how the fee is counted." };
  const ranges: Record<string, { low: number; high: number }> = {};
  for (const c of CURRENCIES) {
    const low = toMinor(str(fd, `low_${c}`));
    const high = toMinor(str(fd, `high_${c}`));
    if (low === "invalid" || high === "invalid") return { ok: false, message: `Enter ${c} amounts as numbers.` };
    if (low == null && high == null) continue;
    if (low == null || high == null || high < low) return { ok: false, message: `The ${c} range needs a low and a high value (high ≥ low).` };
    ranges[c] = { low, high };
  }
  const existing = await db.priceComponent.findMany({ where: { marketCode: market.code, packageId: null, kind } });
  const sortOrder = existing[0]?.sortOrder ?? (ESTIMATE_KINDS.indexOf(kind) + 1) * 10;
  await db.$transaction(async (tx) => {
    for (const c of CURRENCIES) {
      const row = existing.find((e) => e.currency === c);
      const r = ranges[c];
      if (!r) {
        if (row) await tx.priceComponent.delete({ where: { id: row.id } });
        continue;
      }
      const data = { label, description, per, lowMinor: r.low, highMinor: r.high, billedAtCost: true, sortOrder };
      if (row) await tx.priceComponent.update({ where: { id: row.id }, data });
      else await tx.priceComponent.create({ data: { ...data, marketCode: market.code, kind, currency: c } });
    }
  });
  await audit({ actorId: user.id, action: "pricing.estimate.update", entityType: "PriceComponent", entityId: kind, metadata: { ranges } });
  await revalidatePricing();
  return { ok: true, message: `${label} saved.` };
}

/* ───────────────────────── Team & roles ───────────────────────── */

async function setUserRoleImpl(_: AdminResult, fd: FormData): Promise<AdminResult> {
  const user = await staffWith("users:manage_roles");
  if (!user) return DENIED;
  const email = str(fd, "email").toLowerCase();
  const role = str(fd, "role") as Role;
  if (!ROLES.includes(role)) return { ok: false, message: "Choose a role." };
  const target = await db.user.findUnique({ where: { email } });
  if (!target) return { ok: false, message: "No account with that email. Ask them to sign up first." };
  if (target.id === user.id) return { ok: false, message: "You can’t change your own role." };
  if (!target.emailVerified) return { ok: false, message: "That account hasn’t confirmed its email yet." };
  if (target.role === role) return { ok: true, message: "No change: that’s already their role." };
  // Bumping sessionVersion signs them out everywhere so the new role takes effect immediately.
  await db.user.update({ where: { id: target.id }, data: { role, sessionVersion: { increment: 1 } } });
  await audit({ actorId: user.id, action: "user.role.change", entityType: "User", entityId: target.id, metadata: { from: target.role, to: role } });
  await refresh();
  return { ok: true, message: `${email} is now ${role.replace("_", " ").toLowerCase()}. They’ll need to sign in again.` };
}

/* ───────────────────────── Exports ───────────────────────── */

export const updateStage = wrap("updateStage", updateStageImpl);
export const uploadStageEvidence = wrap("uploadStageEvidence", uploadStageEvidenceImpl);
export const addNote = wrap("addNote", addNoteImpl);
export const assignManager = wrap("assignManager", assignManagerImpl);
export const setCaseStatus = wrap("setCaseStatus", setCaseStatusImpl);
export const resolveFlag = wrap("resolveFlag", resolveFlagImpl);
export const setKycStatus = wrap("setKycStatus", setKycStatusImpl);
export const assignProvider = wrap("assignProvider", assignProviderImpl);
export const releaseProvider = wrap("releaseProvider", releaseProviderImpl);
export const reviewDocument = wrap("reviewDocument", reviewDocumentImpl);
export const saveProvider = wrap("saveProvider", saveProviderImpl);
export const verifyProvider = wrap("verifyProvider", verifyProviderImpl);
export const setProviderActive = wrap("setProviderActive", setProviderActiveImpl);
export const savePackage = wrap("savePackage", savePackageImpl);
export const saveEstimate = wrap("saveEstimate", saveEstimateImpl);
export const setUserRole = wrap("setUserRole", setUserRoleImpl);
