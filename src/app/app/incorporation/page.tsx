import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/app/page-header";
import { ActorTag, ModeTag } from "@/components/workflow/labels";
import { StageStatusBadge } from "@/components/workflow/status";
import { sampleCase } from "@/lib/sample-data";
import { mexico } from "@/config/markets/mexico";

export const metadata: Metadata = { title: "Incorporation" };

export default function IncorporationPage() {
  const c = sampleCase;
  return (
    <div className="space-y-8">
      <PageHeader eyebrow={c.reference} title="Incorporation" description="Your case at a glance. The full stage-by-stage view lives in Progress." actions={<Button asChild size="sm"><Link href="/app/progress">Open tracker <ArrowRight /></Link></Button>} />
      <div className="grid gap-6 lg:grid-cols-3">
        {[
          ["Company", `${c.companyName}, ${c.entityType}`],
          ["Package", c.packageName],
          ["Case manager", c.caseManager],
        ].map(([k, v]) => (
          <Card key={k}><CardBody><p className="text-[12.5px] text-slate">{k}</p><p className="mt-1 text-[15px] font-medium">{v}</p></CardBody></Card>
        ))}
      </div>
      <Card>
        <CardHeader><CardTitle>Review flags on your case</CardTitle></CardHeader>
        <ul className="divide-y divide-line-2">
          {c.reviewFlags.map((f) => {
            const t = mexico.reviewTriggers.find((x) => x.key === f)!;
            return (
              <li key={f} className="flex gap-3 px-5 py-4">
                <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600" />
                <div><p className="text-[14px] font-medium">{t.label}</p><p className="text-[13px] text-slate">{t.description}</p></div>
              </li>
            );
          })}
        </ul>
      </Card>
      <Card>
        <CardHeader><CardTitle>Workflow</CardTitle><span className="text-[12px] text-slate">LAND IT Mexico</span></CardHeader>
        <ul className="divide-y divide-line-2">
          {c.stages.map((s) => (
            <li key={s.key} className="flex flex-wrap items-center gap-x-3 gap-y-1.5 px-5 py-3">
              <span className="font-mono text-[11px] text-slate-2">{String(s.order).padStart(2, "0")}</span>
              <span className="flex-1 text-[14px]">{s.title}</span>
              <ModeTag mode={s.mode} />
              <ActorTag actor={s.actor} />
              <StageStatusBadge status={s.status} />
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
