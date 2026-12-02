import { Check, CircleDashed, FileCheck2, FileClock, FileText, Folder, Home, Layers, LifeBuoy, Loader2, Receipt, Users } from "lucide-react";
import { LogoMark } from "@/components/brand/logo";
import { ActorTag } from "@/components/workflow/labels";
import type { StepActor } from "@/config/markets/types";
import { cn } from "@/lib/utils";

// Load choreography (ms), timed after the dashboard itself rises in.
const T = { rows: 1150, segs: 1350, toast: 2100 };
const v = (vars: Record<string, string | number>) => vars as React.CSSProperties;

type Row = { title: string; actor: StepActor; status: "done" | "active" | "waiting" | "todo"; meta: string };

const rows: Row[] = [
  { title: "KYC Verification", actor: "customer", status: "done", meta: "2 shareholders verified" },
  { title: "Corporate Structure", actor: "professional", status: "done", meta: "Validated by professional" },
  { title: "Name Authorization", actor: "authority", status: "waiting", meta: "Waiting for authority" },
  { title: "Power of Attorney", actor: "customer", status: "active", meta: "Apostille and translation needed" },
  { title: "Legal Documentation", actor: "professional", status: "todo", meta: "Starts after power of attorney" },
  { title: "Notarial Incorporation", actor: "professional", status: "todo", meta: "May require attendance" },
];

function StatusIcon({ status }: { status: Row["status"] }) {
  if (status === "done")
    return (
      <span className="grid size-5 place-items-center rounded-full bg-ink text-white">
        <Check className="size-3" strokeWidth={3} />
      </span>
    );
  if (status === "active")
    return (
      <span className="grid size-5 place-items-center rounded-full bg-accent ring-4 ring-accent/25">
        <span className="size-1.5 rounded-full bg-ink" />
      </span>
    );
  if (status === "waiting")
    return (
      <span className="grid size-5 place-items-center rounded-full border border-amber-300 bg-amber-50 text-amber-700">
        <Loader2 className="size-3 animate-spin [animation-duration:2.4s]" />
      </span>
    );
  return <CircleDashed className="size-5 text-[#cbd0d6]" strokeWidth={1.5} />;
}

const nav = [
  { label: "Overview", Icon: Home },
  { label: "Incorporation", Icon: Layers, active: true },
  { label: "Documents", Icon: Folder },
  { label: "Shareholders", Icon: Users },
  { label: "Payments", Icon: Receipt },
  { label: "Support", Icon: LifeBuoy },
];

export function HeroDashboard() {
  return (
    <div className="relative">
      <div aria-hidden className="absolute -top-24 left-1/2 h-64 w-[70%] -translate-x-1/2 rounded-full bg-accent/25 blur-[100px]" />
      <div className="relative overflow-hidden rounded-[18px] border border-line bg-white shadow-float ring-1 ring-black/[0.02]">
        {/* Top bar */}
        <div className="flex h-11 items-center justify-between border-b border-line-2 bg-mist-2 px-4">
          <div className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-[#e3e5e8]" />
            <span className="size-2.5 rounded-full bg-[#e3e5e8]" />
            <span className="size-2.5 rounded-full bg-[#e3e5e8]" />
          </div>
          <div className="hidden items-center gap-2 rounded-md border border-line bg-white px-3 py-1 font-mono text-[11px] text-slate sm:flex">
            app.landit / incorporation
          </div>
          <span className="font-mono text-[10.5px] uppercase tracking-wider text-slate-2">Sample data</span>
        </div>

        <div className="grid md:grid-cols-[188px_1fr] lg:grid-cols-[188px_1fr_260px]">
          {/* Sidebar */}
          <aside className="hidden border-r border-line-2 p-3 md:block">
            <div className="flex items-center gap-2 px-2 py-1.5">
              <LogoMark className="size-6" />
              <span className="text-[13px] font-semibold tracking-tight">Norte Labs</span>
            </div>
            <ul className="mt-4 space-y-0.5">
              {nav.map(({ label, Icon, active }) => (
                <li key={label} className={cn("flex items-center gap-2.5 rounded-md px-2 py-1.5 text-[12.5px]", active ? "bg-mist font-medium text-ink" : "text-slate")}>
                  <Icon className="size-3.5" strokeWidth={1.75} />
                  {label}
                </li>
              ))}
            </ul>
            <div className="mt-8 rounded-lg border border-line-2 p-2.5">
              <p className="font-mono text-[10px] uppercase tracking-wider text-slate-2">Market</p>
              <p className="mt-1 flex items-center gap-1.5 text-[12px] font-medium">
                <span className="size-1.5 rounded-full bg-accent ring-1 ring-[#9bd650]" /> LAND IT Mexico
              </p>
            </div>
          </aside>

          {/* Main */}
          <div className="min-w-0 p-4 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[10.5px] uppercase tracking-wider text-slate-2">Case LI-MX-SAMPLE</p>
                <h3 className="mt-1 text-[17px] font-semibold tracking-[-0.02em]">Norte Labs, S.A.P.I. de C.V.</h3>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-2.5 py-1 text-[11.5px] font-medium">
                <span className="size-1.5 rounded-full bg-accent ring-1 ring-[#9bd650]" /> In progress
              </span>
            </div>

            <div className="mt-5">
              <div className="flex items-center justify-between text-[11.5px] text-slate">
                <span>Stage 5 of 12 · Power of Attorney</span>
                <span className="font-mono">33%</span>
              </div>
              <div className="mt-2 grid grid-cols-12 gap-1">
                {Array.from({ length: 12 }).map((_, i) => (
                  <span key={i} className="h-1.5 overflow-hidden rounded-full bg-line">
                    {i <= 4 && <span className={cn("intro-seg block h-full rounded-full", i < 4 ? "bg-ink" : "bg-accent")} style={v({ "--i": i, "--d": `${T.segs}ms` })} />}
                  </span>
                ))}
              </div>
            </div>

            <ol className="mt-5 divide-y divide-line-2 rounded-xl border border-line-2">
              {rows.map((r, i) => (
                <li key={r.title} className={cn("intro-row flex items-center gap-3 px-3.5 py-3", r.status === "active" && "bg-[#fbfef6]")} style={v({ "--i": i, "--d": `${T.rows}ms` })}>
                  <StatusIcon status={r.status} />
                  <div className="min-w-0 flex-1">
                    <p className={cn("truncate text-[13px] font-medium", r.status === "todo" && "text-slate")}>{r.title}</p>
                    <p className="truncate text-[11.5px] text-slate">{r.meta}</p>
                  </div>
                  <ActorTag actor={r.actor} className="hidden sm:inline-flex" />
                </li>
              ))}
            </ol>
          </div>

          {/* Right rail */}
          <aside className="hidden border-l border-line-2 bg-mist-2/60 p-4 lg:block">
            <div className="rounded-xl border border-line bg-white p-3.5 shadow-soft">
              <p className="font-mono text-[10px] uppercase tracking-wider text-slate-2">Next action</p>
              <p className="mt-1.5 text-[13px] font-semibold tracking-tight">Sign power of attorney</p>
              <p className="mt-1 text-[11.5px] leading-snug text-slate">Signed abroad, so it needs an apostille and a certified translation.</p>
              <div className="mt-3 flex h-8 items-center justify-center rounded-md bg-ink text-[12px] font-medium text-white">Review document</div>
            </div>

            <p className="mt-5 mb-2 font-mono text-[10px] uppercase tracking-wider text-slate-2">Documents</p>
            <ul className="space-y-1.5">
              {[
                { name: "Passport — A. Ruiz", status: "Approved", Icon: FileCheck2, tone: "text-green-700" },
                { name: "Passport — M. Chen", status: "Approved", Icon: FileCheck2, tone: "text-green-700" },
                { name: "Proof of address", status: "Under review", Icon: FileClock, tone: "text-blue-700" },
                { name: "Power of attorney", status: "Pending", Icon: FileText, tone: "text-slate" },
              ].map((d) => (
                <li key={d.name} className="flex items-center gap-2 rounded-lg border border-line-2 bg-white px-2.5 py-2">
                  <d.Icon className={cn("size-3.5 shrink-0", d.tone)} strokeWidth={1.75} />
                  <span className="min-w-0 flex-1 truncate text-[11.5px]">{d.name}</span>
                  <span className={cn("text-[10.5px] font-medium", d.tone)}>{d.status}</span>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </div>

      {/* Floating notification */}
      <div style={v({ "--d": `${T.toast}ms` })} className="intro-toast absolute -bottom-6 -left-3 hidden w-72 rounded-xl border border-line bg-white/95 p-3.5 shadow-float backdrop-blur md:block lg:-left-8">
        <div className="flex items-start gap-3">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-amber-200 bg-amber-50 text-amber-700">
            <Loader2 className="size-3.5 animate-spin [animation-duration:2.4s]" />
          </span>
          <div>
            <p className="text-[12.5px] font-medium">Name authorization requested</p>
            <p className="mt-0.5 text-[11.5px] leading-snug text-slate">Waiting for the Ministry of Economy. We’ll notify you when it responds.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
