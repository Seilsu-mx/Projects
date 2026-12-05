"use client";

import * as React from "react";
import { Check, ChevronDown, FileCheck2, Paperclip, X } from "lucide-react";
import { ActionForm, Submit } from "@/components/admin/action-form";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Field } from "@/components/ui/label";
import { StageStatusBadge } from "@/components/workflow/status";
import { ActorTag, ModeTag } from "@/components/workflow/labels";
import type { StepActor, StepMode } from "@/config/markets/types";
import type { StageStatus } from "@/lib/domain/status";
import {
  addNote, assignManager, assignProvider, releaseProvider, resolveFlag, reviewDocument, setCaseStatus, setKycStatus, updateStage, uploadStageEvidence,
} from "@/server/actions/admin";
import { cn } from "@/lib/utils";

const STAGE_STATUSES: { value: StageStatus; label: string }[] = [
  { value: "NOT_STARTED", label: "Not started" },
  { value: "PENDING", label: "Pending" },
  { value: "IN_PROGRESS", label: "In progress" },
  { value: "UNDER_REVIEW", label: "Under review" },
  { value: "WAITING_FOR_CLIENT", label: "Waiting for client" },
  { value: "WAITING_FOR_AUTHORITY", label: "Waiting for authority" },
  { value: "ON_HOLD", label: "On hold" },
  { value: "REJECTED", label: "Rejected" },
  { value: "COMPLETED", label: "Completed" },
];

export type StageView = {
  id: string;
  key: string;
  order: number;
  title: string;
  actor: StepActor;
  mode: StepMode;
  requiresEvidence: boolean;
  status: StageStatus;
  nextAction: string | null;
  estimatedTimeline: string | null;
  responsibleParty: string | null;
  evidenceDocumentId: string | null;
  evidenceLabel: string | null;
  updatedAt: string;
  isCurrent: boolean;
};

export type EvidenceOption = { id: string; label: string; status: string; stageKey: string | null };

export function StageRow({ s, evidence, canWrite, viewBase }: { s: StageView; evidence: EvidenceOption[]; canWrite: boolean; viewBase: string }) {
  const [open, setOpen] = React.useState(false);
  const [status, setStatus] = React.useState<StageStatus>(s.status);
  const needsEvidence = s.requiresEvidence && status === "COMPLETED";
  const options = [...evidence].sort((a, b) => Number(b.stageKey === s.key) - Number(a.stageKey === s.key));
  return (
    <li className={cn("px-5 py-4", s.isCurrent && "bg-[#fbfdf7]")}>
      <div className="flex flex-wrap items-start gap-3">
        <span className={cn("mt-0.5 grid size-6 shrink-0 place-items-center rounded-full font-mono text-[11px]", s.status === "COMPLETED" ? "bg-ink text-white" : s.isCurrent ? "bg-accent text-ink" : "bg-mist text-slate")}>
          {s.status === "COMPLETED" ? <Check className="size-3.5" /> : s.order}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[14px] font-medium">{s.title}</p>
            {s.requiresEvidence && <span className="inline-flex items-center gap-1 rounded border border-line px-1.5 py-px text-[10.5px] uppercase tracking-wide text-slate"><FileCheck2 className="size-3" /> Evidence required</span>}
          </div>
          <div className="mt-1.5 flex flex-wrap gap-1.5"><ActorTag actor={s.actor} audience="staff" /><ModeTag mode={s.mode} /></div>
          {s.nextAction && <p className="mt-2 text-[13px] text-ink-2"><span className="text-slate">Next action:</span> {s.nextAction}</p>}
          {s.evidenceDocumentId && (
            <a href={`${viewBase}/${s.evidenceDocumentId}/view`} target="_blank" rel="noreferrer" className="mt-1.5 inline-flex items-center gap-1 text-[12.5px] text-slate underline-offset-2 hover:text-ink hover:underline">
              <Paperclip className="size-3.5" /> {s.evidenceLabel ?? "Evidence"}
            </a>
          )}
        </div>
        <div className="flex items-center gap-2">
          <StageStatusBadge status={s.status} audience="staff" />
          {canWrite && (
            <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="grid size-7 place-items-center rounded-md text-slate hover:bg-mist hover:text-ink" aria-label={`Update ${s.title}`}>
              <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} />
            </button>
          )}
        </div>
      </div>
      {open && canWrite && (
        <ActionForm action={updateStage} className="mt-4 rounded-[10px] border border-line bg-white p-4">
          <input type="hidden" name="caseStageId" value={s.id} />
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Status" htmlFor={`st-${s.id}`}>
              <Select id={`st-${s.id}`} name="status" value={status} onChange={(e) => setStatus(e.target.value as StageStatus)}>
                {STAGE_STATUSES.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </Select>
            </Field>
            <Field label="Evidence document" htmlFor={`ev-${s.id}`} optional={!s.requiresEvidence} hint={needsEvidence ? "Required to complete this stage. Must be approved." : undefined}>
              <Select id={`ev-${s.id}`} name="evidenceDocumentId" defaultValue={s.evidenceDocumentId ?? ""} aria-invalid={needsEvidence && !s.evidenceDocumentId && !options.length ? true : undefined}>
                <option value="">— None —</option>
                {options.map((d) => <option key={d.id} value={d.id} disabled={d.status !== "APPROVED"}>{d.label}{d.status !== "APPROVED" ? ` (${d.status.toLowerCase()})` : ""}</option>)}
              </Select>
            </Field>
            <Field label="Responsible party" htmlFor={`rp-${s.id}`} optional>
              <Input id={`rp-${s.id}`} name="responsibleParty" defaultValue={s.responsibleParty ?? ""} placeholder="e.g. Notaría 123, Legal team" />
            </Field>
            <Field label="Estimated timeline" htmlFor={`tl-${s.id}`} optional>
              <Input id={`tl-${s.id}`} name="estimatedTimeline" defaultValue={s.estimatedTimeline ?? ""} placeholder="e.g. Appointment on Dec 12" />
            </Field>
            <Field label="Next action (visible to the customer)" htmlFor={`na-${s.id}`} optional className="sm:col-span-2">
              <Textarea id={`na-${s.id}`} name="nextAction" defaultValue={s.nextAction ?? ""} className="min-h-16" />
            </Field>
          </div>
          <div className="flex justify-end"><Submit>Save stage</Submit></div>
        </ActionForm>
      )}
    </li>
  );
}

export function EvidenceUploadForm({ caseId, stages }: { caseId: string; stages: { key: string; title: string }[] }) {
  return (
    <ActionForm action={uploadStageEvidence} resetOnSuccess>
      <input type="hidden" name="caseId" value={caseId} />
      <div className="grid gap-3 sm:grid-cols-3">
        <Field label="Stage" htmlFor="ev-stage">
          <Select id="ev-stage" name="stageKey" defaultValue={stages[0]?.key}>
            {stages.map((s) => <option key={s.key} value={s.key}>{s.title}</option>)}
          </Select>
        </Field>
        <Field label="Document name" htmlFor="ev-label" optional>
          <Input id="ev-label" name="label" placeholder="e.g. Incorporation deed no. 4512" />
        </Field>
        <Field label="File (PDF, PNG, JPG · 10 MB)" htmlFor="ev-file">
          <Input id="ev-file" name="file" type="file" accept="application/pdf,image/png,image/jpeg" required className="py-2 file:mr-3 file:border-0 file:bg-transparent file:text-[13px] file:font-medium" />
        </Field>
      </div>
      <div className="flex justify-end"><Submit pendingLabel="Uploading">Upload evidence</Submit></div>
    </ActionForm>
  );
}

export function ReviewForm({ documentId }: { documentId: string }) {
  const [rejecting, setRejecting] = React.useState(false);
  return (
    <ActionForm action={reviewDocument} compact className="w-full sm:w-auto">
      <input type="hidden" name="documentId" value={documentId} />
      {rejecting && (
        <Textarea name="reason" required minLength={5} autoFocus placeholder="Reason the customer will see, e.g. “The photo page is cut off. Upload the full page.”" className="min-h-16 text-[13px] sm:w-80" />
      )}
      <div className="flex justify-end gap-1.5">
        {rejecting ? (
          <>
            <button type="button" onClick={() => setRejecting(false)} className="h-8 rounded-md px-3 text-[13px] text-slate hover:text-ink">Cancel</button>
            <Submit name="decision" value="REJECTED" variant="danger"><X /> Reject</Submit>
          </>
        ) : (
          <>
            <button type="button" onClick={() => setRejecting(true)} className="inline-flex h-8 items-center gap-1.5 rounded-md border border-line bg-white px-3 text-[13px] font-medium shadow-soft hover:bg-mist-2"><X className="size-4" /> Reject</button>
            <Submit name="decision" value="APPROVED"><Check /> Approve</Submit>
          </>
        )}
      </div>
    </ActionForm>
  );
}

export function NoteForm({ caseId }: { caseId: string }) {
  return (
    <ActionForm action={addNote} resetOnSuccess>
      <input type="hidden" name="caseId" value={caseId} />
      <Textarea name="body" required placeholder="Add a note…" className="min-h-20" />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-3 text-[12.5px]">
          <label className="flex items-center gap-1.5"><input type="radio" name="visibility" value="internal" defaultChecked /> Internal</label>
          <label className="flex items-center gap-1.5"><input type="radio" name="visibility" value="customer" /> Share with customer</label>
        </div>
        <Submit>Add note</Submit>
      </div>
    </ActionForm>
  );
}

export function ManagerForm({ caseId, current, staff }: { caseId: string; current: string | null; staff: { id: string; label: string }[] }) {
  return (
    <ActionForm action={assignManager} compact>
      <input type="hidden" name="caseId" value={caseId} />
      <div className="flex gap-2">
        <div className="flex-1"><Select name="managerId" defaultValue={current ?? ""} aria-label="Case manager"><option value="">Unassigned</option>{staff.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</Select></div>
        <Submit variant="secondary" className="h-10">Assign</Submit>
      </div>
    </ActionForm>
  );
}

export function CaseStatusForm({ caseId, current }: { caseId: string; current: string }) {
  const [status, setStatus] = React.useState(current);
  return (
    <ActionForm action={setCaseStatus} compact>
      <input type="hidden" name="caseId" value={caseId} />
      <Select name="status" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Case status">
        <option value="OPEN">Open</option>
        <option value="ON_HOLD">On hold</option>
        <option value="COMPLETED">Completed</option>
        <option value="CANCELLED">Cancelled</option>
      </Select>
      {(status === "ON_HOLD" || status === "CANCELLED") && <Input name="reason" placeholder="Reason (kept in the activity log)" required />}
      <div className="flex justify-end"><Submit variant="secondary" disabled={status === current}>Update status</Submit></div>
    </ActionForm>
  );
}

export function KycForm({ caseId, current }: { caseId: string; current: string }) {
  return (
    <ActionForm action={setKycStatus} compact>
      <input type="hidden" name="caseId" value={caseId} />
      <div className="flex gap-2">
        <div className="flex-1">
          <Select name="kycStatus" defaultValue={current} aria-label="KYC status">
            <option value="NOT_STARTED">Not started</option>
            <option value="IN_REVIEW">In review</option>
            <option value="VERIFIED">Verified</option>
            <option value="REJECTED">Rejected</option>
          </Select>
        </div>
        <Submit variant="secondary" className="h-10">Save</Submit>
      </div>
    </ActionForm>
  );
}

export function ResolveFlagForm({ flagId }: { flagId: string }) {
  const [open, setOpen] = React.useState(false);
  if (!open) return <button type="button" onClick={() => setOpen(true)} className="text-[12.5px] font-medium text-ink underline-offset-2 hover:underline">Resolve</button>;
  return (
    <ActionForm action={resolveFlag} compact className="mt-2">
      <input type="hidden" name="flagId" value={flagId} />
      <Input name="note" required placeholder="How was it resolved?" />
      <div className="flex justify-end gap-1.5"><button type="button" onClick={() => setOpen(false)} className="px-2 text-[12.5px] text-slate">Cancel</button><Submit variant="secondary">Mark resolved</Submit></div>
    </ActionForm>
  );
}

export function AssignProviderForm({ caseId, providers }: { caseId: string; providers: { id: string; label: string }[] }) {
  if (!providers.length) return <p className="text-[12.5px] text-slate">No verified, active providers yet. Add one under Providers.</p>;
  return (
    <ActionForm action={assignProvider} compact>
      <input type="hidden" name="caseId" value={caseId} />
      <Select name="providerId" aria-label="Provider">{providers.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}</Select>
      <div className="flex gap-2">
        <Input name="role" placeholder="Role on this case (optional)" className="flex-1" />
        <Submit variant="secondary" className="h-10">Assign</Submit>
      </div>
    </ActionForm>
  );
}

export function ReleaseProviderButton({ assignmentId }: { assignmentId: string }) {
  return (
    <ActionForm action={releaseProvider} compact>
      <input type="hidden" name="assignmentId" value={assignmentId} />
      <Submit variant="ghost" className="h-7 px-2 text-[12px] text-slate">Release</Submit>
    </ActionForm>
  );
}
