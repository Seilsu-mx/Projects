"use client";

import * as React from "react";
import { Check, ChevronDown, CircleDashed, Clock, FileText, Loader2, Pause, X } from "lucide-react";
import { ActorTag, ModeTag } from "@/components/workflow/labels";
import { StageStatusBadge } from "@/components/workflow/status";
import type { StageStatus } from "@/lib/domain/status";
import type { StepActor, StepMode } from "@/config/markets/types";
import { cn, formatDate } from "@/lib/utils";

export type TrackerStage = {
  key: string;
  order: number;
  title: string;
  description: string;
  actor: StepActor;
  mode: StepMode;
  requiredDocuments: string[];
  indicativeTimeline: string;
  requiresEvidence: boolean;
  status: StageStatus;
  lastUpdate: string | null;
  nextAction: string | null;
};
type Stage = TrackerStage;

function Dot({ status }: { status: Stage["status"] }) {
  if (status === "COMPLETED") return <span className="grid size-7 place-items-center rounded-full bg-ink text-white"><Check className="size-3.5" strokeWidth={3} /></span>;
  if (status === "IN_PROGRESS") return <span className="grid size-7 place-items-center rounded-full bg-accent ring-4 ring-accent/25"><span className="size-2 rounded-full bg-ink" /></span>;
  if (status === "WAITING_FOR_AUTHORITY" || status === "UNDER_REVIEW") return <span className="grid size-7 place-items-center rounded-full border border-amber-300 bg-amber-50 text-amber-700"><Loader2 className="size-3.5 animate-spin [animation-duration:2.4s]" /></span>;
  if (status === "WAITING_FOR_CLIENT") return <span className="grid size-7 place-items-center rounded-full bg-accent ring-4 ring-accent/25"><span className="size-2 rounded-full bg-ink" /></span>;
  if (status === "ON_HOLD") return <span className="grid size-7 place-items-center rounded-full border border-line bg-mist text-slate"><Pause className="size-3.5" /></span>;
  if (status === "REJECTED") return <span className="grid size-7 place-items-center rounded-full bg-red-50 text-red-700"><X className="size-3.5" /></span>;
  return <span className="grid size-7 place-items-center bg-white"><CircleDashed className="size-6 text-[#cbd0d6]" strokeWidth={1.5} /></span>;
}

export function IncorporationTracker({ stages }: { stages: Stage[] }) {
  const firstOpen = stages.find((s) => s.status === "WAITING_FOR_CLIENT" || s.status === "IN_PROGRESS")?.key;
  const [open, setOpen] = React.useState<string | null>(firstOpen ?? null);
  return (
    <ol className="relative">
      {stages.map((s, i) => {
        const isOpen = open === s.key;
        const last = i === stages.length - 1;
        return (
          <li key={s.key} className="relative grid grid-cols-[28px_1fr] gap-4">
            {!last && <span aria-hidden className={cn("absolute top-8 bottom-0 left-[13.5px] w-px", s.status === "COMPLETED" ? "bg-ink" : "bg-line")} />}
            <div className="pt-3"><Dot status={s.status} /></div>
            <div className={cn("mb-2 rounded-[var(--radius-lg)] border transition-colors", isOpen ? "border-line bg-white shadow-card" : "border-transparent hover:bg-mist-2")}>
              <button type="button" onClick={() => setOpen(isOpen ? null : s.key)} aria-expanded={isOpen} className="flex w-full flex-wrap items-center gap-x-3 gap-y-1.5 px-4 py-3.5 text-left">
                <span className="font-mono text-[11px] text-slate-2">{String(s.order).padStart(2, "0")}</span>
                <span className={cn("flex-1 text-[14.5px] font-medium", s.status === "NOT_STARTED" && "text-slate")}>{s.title}</span>
                <StageStatusBadge status={s.status} />
                <ChevronDown className={cn("size-4 text-slate transition-transform", isOpen && "rotate-180")} />
              </button>
              {isOpen && (
                <div className="border-t border-line-2 px-4 pt-4 pb-5">
                  <p className="text-[14px] leading-relaxed text-ink-2">{s.description}</p>
                  {s.nextAction && (
                    <div className="mt-4 rounded-[10px] border border-[#d7f5ae] bg-[#f6fdea] px-3.5 py-3">
                      <p className="font-mono text-[10.5px] uppercase tracking-wider text-accent-ink">Next action</p>
                      <p className="mt-1 text-[13.5px] text-ink">{s.nextAction}</p>
                    </div>
                  )}
                  <dl className="mt-4 grid gap-4 text-[13px] sm:grid-cols-2 lg:grid-cols-4">
                    <div><dt className="text-slate">Responsible</dt><dd className="mt-1.5 flex flex-wrap gap-1.5"><ActorTag actor={s.actor} /><ModeTag mode={s.mode} /></dd></div>
                    <div><dt className="text-slate">Estimated timeline</dt><dd className="mt-1.5 flex items-center gap-1.5"><Clock className="size-3.5 text-slate" />{s.indicativeTimeline}</dd></div>
                    <div><dt className="text-slate">Last update</dt><dd className="mt-1.5">{s.lastUpdate ? formatDate(s.lastUpdate) : "—"}</dd></div>
                    <div><dt className="text-slate">Completion rule</dt><dd className="mt-1.5">{s.requiresEvidence ? "Requires documentary evidence" : "Confirmed by case team"}</dd></div>
                  </dl>
                  {s.requiredDocuments.length > 0 && (
                    <div className="mt-4">
                      <p className="text-[13px] text-slate">Required documents</p>
                      <ul className="mt-2 flex flex-wrap gap-1.5">
                        {s.requiredDocuments.map((d) => (
                          <li key={d} className="inline-flex items-center gap-1.5 rounded-md border border-line bg-mist-2 px-2 py-1 text-[12.5px]"><FileText className="size-3.5 text-slate" />{d}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
