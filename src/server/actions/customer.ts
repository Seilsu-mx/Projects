"use server";

import { createHash, randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { integrations } from "@/lib/integrations";
import { getMarket, defaultMarket } from "@/config/markets";
import { companyDraftSchema, isForeign, reviewFlagsFor, validateCompany, type CompanyDraft } from "@/lib/domain/company-rules";
import { onboardingDraftSchema, onboardingFinalSchema } from "@/lib/validation/onboarding";
import { rateLimit } from "@/lib/rate-limit";
import { audit } from "@/server/audit";
import { currentUserOrNull } from "@/server/guards";
import { getActiveCompany, getOrCreateCustomer } from "@/server/customer/queries";
import { caseReference } from "@/server/customer/reference";

type Result = { ok: boolean; message?: string; errors?: Record<string, string> };

async function customerUser() {
  const user = await currentUserOrNull();
  if (!user || user.role !== "CUSTOMER") return null;
  return user;
}

/* ───────────── Onboarding ───────────── */

async function saveOnboardingDraftImpl(input: { step: number; data: Record<string, string> }): Promise<Result> {
  const user = await customerUser();
  if (!user) return { ok: false, message: "Your session has ended. Please sign in again." };
  const parsed = onboardingDraftSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Some answers are too long." };
  const customer = await getOrCreateCustomer(user.id);
  await db.onboardingDraft.upsert({
    where: { customerId: customer.id },
    update: { step: String(parsed.data.step), data: parsed.data.data },
    create: { customerId: customer.id, step: String(parsed.data.step), data: parsed.data.data },
  });
  return { ok: true };
}

async function completeOnboardingImpl(data: Record<string, string>): Promise<Result> {
  const user = await customerUser();
  if (!user) return { ok: false, message: "Your session has ended. Please sign in again." };
  const parsed = onboardingFinalSchema.safeParse(data);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const i of parsed.error.issues) errors[String(i.path[0])] ??= i.message;
    return { ok: false, errors, message: "Please review the highlighted fields." };
  }
  const d = parsed.data;
  const customer = await getOrCreateCustomer(user.id);
  const market = defaultMarket;
  const entity = market.entityTypes.find((e) => e.shortName === d.entity);
  const names = d.names.split(",").map((n) => n.trim()).filter(Boolean).slice(0, 3);

  await db.$transaction(async (tx) => {
    await tx.customer.update({
      where: { id: customer.id },
      data: {
        legalName: d.legalName,
        nationality: d.nationality,
        residenceCountry: d.residence,
        dateOfBirth: new Date(d.dob),
        phone: d.phone,
        address: { line1: d.address },
        taxId: d.taxId || null,
      },
    });
    const existing = await tx.company.findFirst({ where: { customerId: customer.id }, orderBy: { createdAt: "desc" } });
    if (!existing) {
      await tx.company.create({
        data: {
          customerId: customer.id,
          marketCode: market.code,
          namePreferences: names,
          businessActivity: d.activity,
          entityTypeCode: entity?.code ?? null,
          shareholders: {
            create: [{ kind: "INDIVIDUAL", fullName: d.legalName, nationality: d.nationality, residenceCountry: d.residence, email: user.email ?? null, ownershipBps: d.shareholders === 1 ? 10000 : 0, isLegalRep: false }],
          },
        },
      });
    } else if (existing.status === "DRAFT") {
      await tx.company.update({ where: { id: existing.id }, data: { namePreferences: names, businessActivity: d.activity, entityTypeCode: existing.entityTypeCode ?? entity?.code ?? null } });
    }
    await tx.onboardingDraft.upsert({
      where: { customerId: customer.id },
      update: { step: "done", data },
      create: { customerId: customer.id, step: "done", data },
    });
  });
  await audit({ actorId: user.id, action: "onboarding.completed", entityType: "Customer", entityId: customer.id });
  revalidatePath("/app", "layout");
  return { ok: true };
}

/* ───────────── Company builder ───────────── */

async function saveCompanyImpl(input: CompanyDraft, submit: boolean): Promise<Result & { reference?: string; idMap?: Record<string, string> }> {
  const user = await customerUser();
  if (!user) return { ok: false, message: "Your session has ended. Please sign in again." };
  if (!rateLimit(`company:${user.id}`, 60, 60_000).ok) return { ok: false, message: "Too many saves. Wait a moment." };
  const parsed = companyDraftSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Some values are invalid." };
  const d = parsed.data;
  const market = defaultMarket;
  const customer = await getOrCreateCustomer(user.id);
  let company = await getActiveCompany(user.id);
  if (company && company.status !== "DRAFT") return { ok: false, message: "Your structure is already under professional review. Contact your case team to change it." };

  if (submit) {
    const { issues } = validateCompany(d, market);
    if (issues.length) return { ok: false, message: issues[0] };
  }

  const reference = submit ? caseReference(market.code) : undefined;
  const idMap: Record<string, string> = {};
  await db.$transaction(async (tx) => {
    const data = {
      marketCode: market.code,
      entityTypeCode: d.entity || null,
      initialCapitalMinor: d.capital ? BigInt(d.capital) * BigInt(100) : null,
      capitalCurrency: d.currency,
      administration: d.admin,
      localLegalRep: d.legalRep === "local",
      businessActivity: d.activity,
      additionalServices: d.services,
      ...(d.names.length ? { namePreferences: d.names } : {}),
    };
    if (!company) company = await tx.company.create({ data: { ...data, customerId: customer.id }, include: { shareholders: true } });
    else await tx.company.update({ where: { id: company.id }, data });
    const companyId = company!.id;

    // Replace shareholders (draft only), keeping ids stable where the client sent an existing id.
    const keepIds = d.holders.map((h) => h.id);
    await tx.shareholder.deleteMany({ where: { companyId, id: { notIn: keepIds } } });
    const created: Record<string, string> = {};
    for (const h of d.holders) {
      const row = {
        kind: h.kind,
        fullName: h.name,
        residenceCountry: h.country,
        ownershipBps: Math.round(h.pct * 100),
        isLegalRep: d.legalRep === h.id,
        isBeneficialOwner: h.kind === "INDIVIDUAL",
      };
      const existing = await tx.shareholder.findFirst({ where: { id: h.id, companyId } });
      if (existing) await tx.shareholder.update({ where: { id: h.id }, data: row });
      else created[h.id] = idMap[h.id] = (await tx.shareholder.create({ data: { ...row, companyId } })).id;
    }
    if (d.legalRep && created[d.legalRep]) await tx.shareholder.update({ where: { id: created[d.legalRep] }, data: { isLegalRep: true } });

    if (submit) {
      await tx.company.update({ where: { id: companyId }, data: { status: "SUBMITTED" } });
      const stages = await tx.workflowStage.findMany({ where: { marketCode: market.code }, orderBy: { order: "asc" } });
      const theCase = await tx.incorporationCase.create({
        data: {
          reference: reference!,
          companyId,
          packageCode: "UNSELECTED",
          currentStage: "kyc_verification",
          stages: {
            create: stages.map((s) => ({
              stageId: s.id,
              status: s.key === "account_created" ? "COMPLETED" : s.key === "kyc_verification" ? "WAITING_FOR_CLIENT" : s.key === "corporate_structure" ? "UNDER_REVIEW" : "NOT_STARTED",
              responsibleParty: s.actor,
              nextAction:
                s.key === "kyc_verification" ? "Upload identity documents and proof of address for every shareholder."
                : s.key === "corporate_structure" ? "A professional is reviewing your proposed structure. We’ll contact you if anything needs to change."
                : null,
            })),
          },
          reviewFlags: { create: reviewFlagsFor(d, market).map((key) => ({ key })) },
          events: { create: { type: "case.opened", actorId: user.id, payload: { source: "company_builder" } } },
        },
      });

      // Required documents generated from the structure (market config drives categories).
      const holders = await tx.shareholder.findMany({ where: { companyId } });
      const docs: { category: string; label: string; shareholderId?: string }[] = [];
      for (const h of holders) {
        if (h.kind === "INDIVIDUAL") {
          docs.push({ category: "identity", label: "Passport or national ID", shareholderId: h.id });
          docs.push({ category: "proof_of_address", label: "Proof of address (last 3 months)", shareholderId: h.id });
        } else {
          docs.push({ category: "corporate", label: "Certificate of incorporation (apostilled)", shareholderId: h.id });
          docs.push({ category: "shareholder", label: "Beneficial ownership declaration", shareholderId: h.id });
        }
      }
      if (holders.some((h) => isForeign(h.residenceCountry ?? "", market))) docs.push({ category: "power_of_attorney", label: "Power of attorney" });
      await tx.document.createMany({ data: docs.map((x) => ({ ...x, companyId, required: true })) });
      await tx.auditLog.create({ data: { actorId: user.id, action: "case.opened", entityType: "IncorporationCase", entityId: theCase.id } });
    }
  });

  await audit({ actorId: user.id, action: submit ? "company.submitted" : "company.saved", entityType: "Company", entityId: company!.id });
  revalidatePath("/app", "layout");
  return { ok: true, reference, idMap };
}

/* ───────────── Documents ───────────── */

const ALLOWED: Record<string, number[]> = {
  "application/pdf": [0x25, 0x50, 0x44, 0x46], // %PDF
  "image/png": [0x89, 0x50, 0x4e, 0x47],
  "image/jpeg": [0xff, 0xd8, 0xff],
};
const MAX_BYTES = 10 * 1024 * 1024;

async function uploadDocumentImpl(_: Result, formData: FormData): Promise<Result> {
  const user = await customerUser();
  if (!user) return { ok: false, message: "Your session has ended. Please sign in again." };
  if (!rateLimit(`upload:${user.id}`, 30, 10 * 60_000).ok) return { ok: false, message: "Too many uploads. Try again in a few minutes." };

  const file = formData.get("file");
  const documentId = String(formData.get("documentId") ?? "");
  const newCategory = String(formData.get("category") ?? "");
  const newLabel = String(formData.get("label") ?? "").trim().slice(0, 120);
  if (!(file instanceof File) || file.size === 0) return { ok: false, message: "Choose a file to upload." };
  if (file.size > MAX_BYTES) return { ok: false, message: "Files must be 10 MB or smaller." };
  const buf = Buffer.from(await file.arrayBuffer());
  const type = Object.entries(ALLOWED).find(([, magic]) => magic.every((b, i) => buf[i] === b))?.[0];
  if (!type) return { ok: false, message: "Upload a PDF, PNG or JPG file." };

  const company = await getActiveCompany(user.id);
  if (!company) return { ok: false, message: "Complete onboarding before uploading documents." };
  const customer = await getOrCreateCustomer(user.id);
  const market = getMarket(company.marketCode);

  let doc = documentId ? await db.document.findFirst({ where: { id: documentId, companyId: company.id } }) : null;
  if (documentId && !doc) return { ok: false, message: "Document not found." };
  if (doc && doc.status === "APPROVED") return { ok: false, message: "This document is already approved." };
  if (!doc) {
    if (!market.documentCategories.some((c) => c.key === newCategory) || newLabel.length < 2) return { ok: false, message: "Choose a category and name the document." };
    doc = await db.document.create({ data: { companyId: company.id, category: newCategory, label: newLabel } });
  }

  const key = `customers/${customer.id}/documents/${doc.id}/${randomUUID()}`;
  await integrations.storage.put({ key, body: buf, contentType: type });
  await db.document.update({
    where: { id: doc.id },
    data: {
      storageKey: key,
      mimeType: type,
      sizeBytes: buf.length,
      sha256: createHash("sha256").update(buf).digest("hex"),
      originalName: file.name.slice(0, 200),
      status: "UPLOADED",
      uploadedAt: new Date(),
      rejectionReason: null,
    },
  });
  await audit({ actorId: user.id, action: doc.storageKey ? "document.replaced" : "document.uploaded", entityType: "Document", entityId: doc.id, metadata: { size: buf.length, type } });
  revalidatePath("/app/documents");
  revalidatePath("/app");
  return { ok: true, message: "Uploaded. Your case team will review it." };
}

/* ───────────── Error boundary for actions ─────────────
 * An unexpected failure (database, storage) must not crash the page. Log it with
 * context for the server logs and return a friendly message with a short code. */

function failure(scope: string, err: unknown): Result {
  const code = (err as { code?: string })?.code ?? (err as Error)?.name ?? "UNKNOWN";
  console.error(`[action:${scope}] failed (${code})`, err);
  return { ok: false, message: `We couldn’t save this right now. Please try again in a moment. (Error ${code})` };
}

export async function saveOnboardingDraft(input: { step: number; data: Record<string, string> }): Promise<Result> {
  try { return await saveOnboardingDraftImpl(input); } catch (err) { return failure("saveOnboardingDraft", err); }
}

export async function completeOnboarding(data: Record<string, string>): Promise<Result> {
  try { return await completeOnboardingImpl(data); } catch (err) { return failure("completeOnboarding", err); }
}

export async function saveCompany(input: CompanyDraft, submit: boolean): Promise<Result & { reference?: string; idMap?: Record<string, string> }> {
  try { return await saveCompanyImpl(input, submit); } catch (err) { return failure("saveCompany", err); }
}

export async function uploadDocument(prev: Result, formData: FormData): Promise<Result> {
  try { return await uploadDocumentImpl(prev, formData); } catch (err) { return failure("uploadDocument", err); }
}
