import Link from "next/link";
import { ArrowRight, FileWarning, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { DocStatusBadge, StageStatusBadge } from "@/components/workflow/status";
import { ActorTag } from "@/components/workflow/labels";
import { sampleCase, sampleDocuments } from "@/lib/sample-data";
import { mexico } from "@/config/markets/mexico";
import { requireUser } from "@/server/guards";
import { cn } from "@/lib/utils";

export default async function DashboardPage() {
  const user = await requireUser();
  const c = sampleCase;
  const done = c.stages.filter((s) => s.status === "COMPLETED").length;
  const current = c.stages.find((s) => s.status !== "COMPLETED")!;
  const action = c.stages.find((s) => s.status === "WAITING_FOR_CLIENT");
  const upcoming = c.stages.filter((s) => s.order >= current.order).slice(0, 5);
  const attentionDocs = sampleDocuments.filter((d) => d.status === "REJECTED" || d.status === "PENDING").slice(0, 4);
  const firstName = (user.name ?? "there").split(" ")[0];

  return (
    <div className="space-y-8">
      <div>
        <p className="text-[14px] text-slate">Good to see you, {firstName}</p>
        <h1 className="mt-1 text-[28px] font-semibold tracking-[-0.035em]">Your company is on its way.</h1>
      </div>

      <Card className="overflow-hidden">
        <div className="grid lg:grid-cols-[1.4fr_1fr]">
          <div className="p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-slate-2">{c.reference}</p>
                <h2 className="mt-1 text-[20px] font-semibold tracking-[-0.025em]">{c.companyName}, {c.entityType}</h2>
                <p className="mt-1 text-[13px] text-slate">{c.packageName} package · Case manager: {c.caseManager}</p>
              </div>
              <StageStatusBadge status={current.status} />
            </div>
            <div className="mt-6">
              <div className="flex justify-between text-[12.5px] text-slate">
                <span>Stage {current.order} of {c.stages.length} · {current.title}</span>
                <span className="font-mono">{Math.round((done / c.stages.length) * 100)}%</span>
              </div>
              <div className="mt-2 grid grid-cols-12 gap-1">
                {c.stages.map((s) => (
                  <span key={s.key} title={s.title} className={cn("h-2 rounded-full", s.status === "COMPLETED" ? "bg-ink" : s.order === current.order ? "bg-amber-300" : s.status === "WAITING_FOR_CLIENT" ? "bg-accent" : "bg-line")} />
                ))}
              </div>
            </div>
          </div>
          {action && (
            <div className="border-t border-line-2 bg-[#fbfef6] p-6 lg:border-t-0 lg:border-l">
              <p className="font-mono text-[11px] uppercase tracking-wider text-accent-ink">Your next action</p>
              <p className="mt-2 text-[16px] font-semibold tracking-[-0.015em]">{action.title}</p>
              <p className="mt-1 text-[13.5px] leading-relaxed text-slate">{action.nextAction}</p>
              <Button asChild size="sm" className="mt-5"><Link href="/app/progress">Open stage <ArrowRight /></Link></Button>
            </div>
          )}
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader><CardTitle>Upcoming stages</CardTitle><Link href="/app/progress" className="text-[13px] text-slate hover:text-ink">View all</Link></CardHeader>
          <ul className="divide-y divide-line-2">
            {upcoming.map((s) => (
              <li key={s.key} className="flex flex-wrap items-center gap-x-3 gap-y-1.5 px-5 py-3.5">
                <span className="font-mono text-[11px] text-slate-2">{String(s.order).padStart(2, "0")}</span>
                <span className="flex-1 text-[14px] font-medium">{s.title}</span>
                <ActorTag actor={s.actor} />
                <StageStatusBadge status={s.status} />
              </li>
            ))}
          </ul>
        </Card>
        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Documents needing attention</CardTitle><Link href="/app/documents" className="text-[13px] text-slate hover:text-ink">Open</Link></CardHeader>
            <ul className="divide-y divide-line-2">
              {attentionDocs.map((d) => (
                <li key={d.id} className="flex items-center gap-3 px-5 py-3">
                  <FileWarning className="size-4 shrink-0 text-slate" strokeWidth={1.75} />
                  <div className="min-w-0 flex-1"><p className="truncate text-[13.5px] font-medium">{d.name}</p><p className="truncate text-[12px] text-slate">{d.owner}</p></div>
                  <DocStatusBadge status={d.status} />
                </li>
              ))}
            </ul>
          </Card>
          <Card>
            <CardBody className="space-y-3">
              <p className="text-[13px] font-semibold">Flagged for professional review</p>
              <ul className="flex flex-wrap gap-1.5">
                {c.reviewFlags.map((f) => (
                  <li key={f} className="rounded-md border border-amber-200 bg-amber-50 px-2 py-1 text-[12px] text-amber-900">{mexico.reviewTriggers.find((t) => t.key === f)?.label}</li>
                ))}
              </ul>
              <Link href="/app/support" className="inline-flex items-center gap-1.5 pt-1 text-[13px] font-medium"><MessageSquare className="size-3.5" /> Ask your case team</Link>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}
