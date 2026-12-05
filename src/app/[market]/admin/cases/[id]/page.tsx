import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, Flag } from "lucide-react";
import Link from "@/components/routing/link";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DocStatusBadge } from "@/components/workflow/status";
import { CaseStatusBadge, caseCompanyName } from "@/components/admin/cases-table";
import {
  AssignProviderForm, CaseStatusForm, EvidenceUploadForm, KycForm, ManagerForm, NoteForm, ReleaseProviderButton, ResolveFlagForm, ReviewForm, StageRow, type StageView,
} from "@/components/admin/case-forms";
import type { StepActor, StepMode } from "@/config/markets/types";
import { getMarket } from "@/config/markets";
import { providerKindLabels, type ProviderKind } from "@/lib/domain/providers";
import { can, roleLabels, type Role } from "@/lib/auth/rbac";
import { formatDate, formatMoney } from "@/lib/utils";
import { requirePermission } from "@/server/guards";
import { requestMarket, mpath } from "@/server/market";
import { getCaseDetail, listProviders, listStaff } from "@/server/admin/queries";
import { audit } from "@/server/audit";

export const metadata: Metadata = { title: "Case" };

const eventText: Record<string, (p: Record<string, unknown>) => string> = {
  "case.opened": () => "Case opened from the company builder",
  "stage.updated": (p) => `${p.title ?? p.stage}: ${String(p.from).toLowerCase().replaceAll("_", " ")} → ${String(p.to).toLowerCase().replaceAll("_", " ")}`,
  "evidence.uploaded": (p) => `Evidence uploaded: ${p.label}`,
  "note.internal": () => "Internal note added",
  "note.customer": () => "Update shared with the customer",
  "case.manager.assigned": (p) => (p.managerId ? "Case manager assigned" : "Case manager removed"),
  "case.status": (p) => `Case ${String(p.to).toLowerCase().replace("_", " ")}${p.reason ? `: ${p.reason}` : ""}`,
  "flag.resolved": (p) => `Review flag resolved: ${String(p.key).replaceAll("_", " ")}`,
  "kyc.status": (p) => `KYC set to ${String(p.to).toLowerCase().replace("_", " ")}`,
  "provider.assigned": (p) => `${p.name} assigned${p.role ? ` as ${p.role}` : ""}`,
  "provider.released": (p) => `${p.name} released`,
  "document.approved": (p) => `Approved “${p.label}”`,
  "document.rejected": (p) => `Rejected “${p.label}”: ${p.reason}`,
};

export default async function CaseDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePermission("cases:read");
  const { id } = await params;
  const market = await requestMarket();
  const c = await getCaseDetail(id, market.code);
  if (!c) notFound();
  await audit({ actorId: user.id, action: "customer.pii.view", entityType: "IncorporationCase", entityId: c.id });

  const canWrite = can(user.role, "cases:write");
  const canReview = can(user.role, "documents:review");
  const def = getMarket(c.company.marketCode);
  const [staff, providers] = canWrite ? await Promise.all([listStaff(), listProviders(market.code)]) : [[], []];
  const viewBase = await mpath("/app/documents");
  const viewHref = (docId: string) => `${viewBase}/${docId}/view`;
  const docsById = new Map(c.company.documents.map((d) => [d.id, d]));
  const currentKey = c.currentStage;

  const stages: StageView[] = c.stages.map((s) => {
    const cfg = def.workflow.find((w) => w.key === s.stage.key);
    return {
      id: s.id,
      key: s.stage.key,
      order: s.stage.order,
      title: s.stage.title,
      actor: (cfg?.actor ?? s.stage.actor) as StepActor,
      mode: (cfg?.mode ?? s.stage.mode) as StepMode,
      requiresEvidence: s.stage.requiresEvidence,
      status: s.status,
      nextAction: s.nextAction,
      estimatedTimeline: s.estimatedTimeline,
      responsibleParty: s.responsibleParty,
      evidenceDocumentId: s.evidenceDocumentId,
      evidenceLabel: s.evidenceDocumentId ? docsById.get(s.evidenceDocumentId)?.label ?? null : null,
      updatedAt: s.updatedAt.toISOString(),
      isCurrent: s.stage.key === currentKey && c.status === "OPEN",
    };
  });
  const evidenceOptions = c.company.documents.filter((d) => d.storageKey).map((d) => ({ id: d.id, label: d.label + (d.shareholder ? ` · ${d.shareholder.fullName}` : ""), status: d.status, stageKey: d.stageKey }));
  const completed = stages.filter((s) => s.status === "COMPLETED").length;
  const cust = c.company.customer;
  const entity = def.entityTypes.find((e) => e.code === c.company.entityTypeCode);
  const openFlags = c.reviewFlags.filter((f) => !f.resolvedAt);
  const activeAssignments = c.assignments.filter((a) => !a.releasedAt);

  return (
    <div className="space-y-6">
      <Link href="/admin/cases" className="inline-flex items-center gap-1.5 text-[13px] text-slate hover:text-ink"><ArrowLeft className="size-4" /> Cases</Link>
      <div className="flex flex-col gap-4 border-b border-line-2 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="mb-1.5 font-mono text-[11.5px] uppercase tracking-wider text-slate-2">{c.reference}</p>
          <h1 className="text-[26px] font-semibold tracking-[-0.03em]">{caseCompanyName(c)}</h1>
          <p className="mt-1.5 text-[14px] text-slate">{entity?.name ?? "Structure not set"} · {c.packageCode === "UNSELECTED" ? "Package not selected" : `${c.packageCode.toLowerCase()} package`} · opened {formatDate(c.openedAt.toISOString())}</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[13px] text-slate tabular-nums">{completed}/{stages.length} stages</span>
          <CaseStatusBadge status={c.status} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-6">
          <Card>
            <CardHeader><CardTitle>Workflow</CardTitle><span className="text-[12px] text-slate">Stages marked “evidence required” can only be completed with an approved document.</span></CardHeader>
            <ol className="divide-y divide-line-2">
              {stages.map((s) => <StageRow key={s.id} s={s} evidence={evidenceOptions} canWrite={canWrite} viewBase={viewBase} />)}
            </ol>
          </Card>

          {canWrite && (
            <Card>
              <CardHeader><CardTitle>Upload stage evidence</CardTitle><span className="text-[12px] text-slate">Deeds, registry receipts, RFC certificates. Private; never public.</span></CardHeader>
              <CardBody><EvidenceUploadForm caseId={c.id} stages={stages.filter((s) => s.requiresEvidence).map((s) => ({ key: s.key, title: s.title }))} /></CardBody>
            </Card>
          )}

          <Card>
            <CardHeader><CardTitle>Documents</CardTitle><span className="text-[12px] text-slate">{c.company.documents.filter((d) => d.status === "APPROVED").length} of {c.company.documents.length} approved</span></CardHeader>
            {c.company.documents.length ? (
              <ul className="divide-y divide-line-2">
                {c.company.documents.map((d) => (
                  <li key={d.id} className="flex flex-wrap items-start gap-3 px-5 py-3.5">
                    <div className="min-w-0 flex-1">
                      <p className="text-[13.5px] font-medium">{d.label}{d.shareholder && <span className="font-normal text-slate"> · {d.shareholder.fullName}</span>}</p>
                      <p className="text-[12px] text-slate">
                        {d.category === "evidence" ? `Stage evidence · ${def.workflow.find((w) => w.key === d.stageKey)?.title ?? ""}` : d.required ? "Required" : "Additional"}
                        {d.uploadedAt && ` · uploaded ${formatDate(d.uploadedAt.toISOString())}`}
                        {d.storageKey && <> · <a href={viewHref(d.id)} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-ink">View</a></>}
                      </p>
                      {d.status === "REJECTED" && d.rejectionReason && <p className="mt-1 text-[12px] text-red-700">Rejected: {d.rejectionReason}</p>}
                    </div>
                    <DocStatusBadge status={d.status} />
                    {canReview && d.storageKey && (d.status === "UPLOADED" || d.status === "UNDER_REVIEW") && <ReviewForm documentId={d.id} />}
                  </li>
                ))}
              </ul>
            ) : <CardBody><p className="text-[13px] text-slate">No documents yet.</p></CardBody>}
          </Card>

          <Card>
            <CardHeader><CardTitle>Notes</CardTitle></CardHeader>
            <CardBody className="space-y-4">
              {canWrite && <NoteForm caseId={c.id} />}
              {c.notes.length ? (
                <ul className="space-y-3">
                  {c.notes.map((n) => (
                    <li key={n.id} className={n.internal ? "rounded-[10px] border border-line bg-mist-2 p-3" : "rounded-[10px] border border-[#d7f5ae] bg-[#f6fdee] p-3"}>
                      <p className="whitespace-pre-wrap text-[13.5px]">{n.body}</p>
                      <p className="mt-1.5 text-[11.5px] text-slate">{n.author.name ?? n.author.email} · {formatDate(n.createdAt.toISOString())} · {n.internal ? "Internal" : "Shared with customer"}</p>
                    </li>
                  ))}
                </ul>
              ) : <p className="text-[13px] text-slate">No notes yet.</p>}
            </CardBody>
          </Card>

          <Card>
            <CardHeader><CardTitle>Activity</CardTitle></CardHeader>
            <ol className="divide-y divide-line-2">
              {c.events.map((e) => {
                const actor = e.actorId ? c.actors.get(e.actorId) : null;
                const text = eventText[e.type]?.((e.payload ?? {}) as Record<string, unknown>) ?? e.type;
                return (
                  <li key={e.id} className="flex gap-3 px-5 py-2.5 text-[13px]">
                    <span className="w-24 shrink-0 text-[12px] text-slate tabular-nums">{formatDate(e.createdAt.toISOString())}</span>
                    <span className="min-w-0 flex-1">{text}</span>
                    {actor && <span className="shrink-0 text-[12px] text-slate">{actor.name ?? actor.email}{actor.role !== "CUSTOMER" && ` · ${roleLabels[actor.role as Role]}`}</span>}
                  </li>
                );
              })}
            </ol>
          </Card>
        </div>

        <aside className="space-y-4">
          <Card>
            <CardHeader><CardTitle>Customer</CardTitle><Badge tone={cust.kycStatus === "VERIFIED" ? "success" : cust.kycStatus === "REJECTED" ? "danger" : "warning"} dot>KYC {cust.kycStatus.toLowerCase().replace("_", " ")}</Badge></CardHeader>
            <CardBody className="space-y-3">
              <dl className="space-y-2 text-[13px]">
                {[
                  ["Name", cust.legalName ?? cust.user.name ?? "—"],
                  ["Email", cust.user.email],
                  ["Phone", cust.phone ?? "—"],
                  ["Nationality", cust.nationality ?? "—"],
                  ["Residence", cust.residenceCountry ?? "—"],
                ].map(([k, v]) => <div key={k} className="flex justify-between gap-3"><dt className="text-slate">{k}</dt><dd className="min-w-0 truncate text-right">{v}</dd></div>)}
              </dl>
              {canWrite && <div className="border-t border-line-2 pt-3"><p className="mb-1.5 text-[12px] text-slate">KYC status</p><KycForm caseId={c.id} current={cust.kycStatus} /></div>}
              <p className="text-[11.5px] text-slate">Access to this profile is recorded in the audit log.</p>
            </CardBody>
          </Card>

          <Card>
            <CardHeader><CardTitle>Case</CardTitle></CardHeader>
            <CardBody className="space-y-4">
              <div><p className="mb-1.5 text-[12px] text-slate">Case manager</p>{canWrite ? <ManagerForm caseId={c.id} current={c.caseManagerId} staff={staff.filter((s) => !s.disabledAt).map((s) => ({ id: s.id, label: `${s.name ?? s.email} · ${roleLabels[s.role as Role]}` }))} /> : <p className="text-[13.5px]">{c.caseManager?.name ?? "Unassigned"}</p>}</div>
              {canWrite && <div className="border-t border-line-2 pt-4"><p className="mb-1.5 text-[12px] text-slate">Status</p><CaseStatusForm caseId={c.id} current={c.status} /></div>}
            </CardBody>
          </Card>

          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><Flag className="size-3.5" /> Review flags</CardTitle><span className="text-[12px] text-slate">{openFlags.length} open</span></CardHeader>
            <CardBody>
              {c.reviewFlags.length ? (
                <ul className="space-y-3">
                  {c.reviewFlags.map((f) => {
                    const t = def.reviewTriggers.find((r) => r.key === f.key);
                    return (
                      <li key={f.id} className={f.resolvedAt ? "opacity-60" : ""}>
                        <p className="text-[13px] font-medium">{t?.label ?? f.key}</p>
                        <p className="text-[12px] text-slate">{f.resolvedAt ? `Resolved: ${f.note}` : t?.description}</p>
                        {!f.resolvedAt && canWrite && <ResolveFlagForm flagId={f.id} />}
                      </li>
                    );
                  })}
                </ul>
              ) : <p className="text-[13px] text-slate">No review triggers for this structure.</p>}
            </CardBody>
          </Card>

          <Card>
            <CardHeader><CardTitle>Providers</CardTitle></CardHeader>
            <CardBody className="space-y-3">
              {activeAssignments.length ? (
                <ul className="space-y-2">
                  {activeAssignments.map((a) => (
                    <li key={a.id} className="flex items-center justify-between gap-2">
                      <div className="min-w-0"><p className="truncate text-[13px] font-medium">{a.provider.name}</p><p className="text-[12px] text-slate">{a.role === a.provider.kind ? providerKindLabels[a.provider.kind as ProviderKind] ?? a.role : a.role} · since {formatDate(a.assignedAt.toISOString())}</p></div>
                      {canWrite && <ReleaseProviderButton assignmentId={a.id} />}
                    </li>
                  ))}
                </ul>
              ) : <p className="text-[13px] text-slate">No provider assigned.</p>}
              {canWrite && (
                <div className="border-t border-line-2 pt-3">
                  <AssignProviderForm caseId={c.id} providers={providers.filter((p) => p.active && p.verifiedAt && !activeAssignments.some((a) => a.providerId === p.id)).map((p) => ({ id: p.id, label: `${p.name} · ${providerKindLabels[p.kind as ProviderKind] ?? p.kind}` }))} />
                </div>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader><CardTitle>Structure</CardTitle></CardHeader>
            <CardBody className="space-y-3 text-[13px]">
              <dl className="space-y-2">
                <div className="flex justify-between gap-3"><dt className="text-slate">Capital</dt><dd>{c.company.initialCapitalMinor ? formatMoney(Number(c.company.initialCapitalMinor), (c.company.capitalCurrency as "MXN" | "USD") ?? "MXN") : "—"}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-slate">Administration</dt><dd>{c.company.administration === "BOARD" ? "Board" : c.company.administration ? "Sole administrator" : "—"}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-slate">Legal rep.</dt><dd>{c.company.localLegalRep ? "Coordinated by LAND IT." : c.company.shareholders.find((s) => s.isLegalRep)?.fullName ?? "—"}</dd></div>
              </dl>
              <ul className="space-y-1.5 border-t border-line-2 pt-3">
                {c.company.shareholders.map((s) => (
                  <li key={s.id} className="flex justify-between gap-3"><span className="min-w-0 truncate">{s.fullName} <span className="text-slate">· {s.kind === "CORPORATE" ? "Corporate" : "Individual"}, {s.residenceCountry}</span></span><span className="tabular-nums">{(s.ownershipBps / 100).toFixed(s.ownershipBps % 100 ? 2 : 0)}%</span></li>
                ))}
              </ul>
              {c.company.businessActivity && <p className="border-t border-line-2 pt-3 text-slate">{c.company.businessActivity}</p>}
            </CardBody>
          </Card>
        </aside>
      </div>
    </div>
  );
}
