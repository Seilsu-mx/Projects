import type { Metadata } from "next";
import Link from "@/components/routing/link";
import { ArrowRight, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/app/page-header";
import { NoCase } from "@/components/app/no-case";
import { ActorTag, ModeTag } from "@/components/workflow/labels";
import { StageStatusBadge } from "@/components/workflow/status";
import { requireUser } from "@/server/guards";
import { getActiveCase } from "@/server/customer/queries";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Incorporation" };

export default async function IncorporationPage() {
  const user = await requireUser();
  const c = await getActiveCase(user.id);
  if (!c) return (<div className="space-y-8"><PageHeader title="Incorporation" /><NoCase /></div>);
  const entity = c.market.entityTypes.find((e) => e.code === c.company.entityTypeCode);
  return (
    <div className="space-y-8">
      <PageHeader eyebrow={c.reference} title="Incorporation" description="Your case at a glance. The full stage-by-stage view lives in Progress." actions={<Button asChild size="sm"><Link href="/app/progress">Open tracker <ArrowRight /></Link></Button>} />
      <div className="grid gap-4 lg:grid-cols-4">
        {[
          ["Company", c.company.approvedName ?? c.company.namePreferences[0] ?? "—"],
          ["Proposed structure", entity?.shortName ?? "—"],
          ["Case manager", c.caseManager?.name ?? "Being assigned"],
          ["Opened", formatDate(c.openedAt.toISOString())],
        ].map(([k, v]) => (
          <Card key={k}><CardBody><p className="text-[12.5px] text-slate">{k}</p><p className="mt-1 text-[15px] font-medium">{v}</p></CardBody></Card>
        ))}
      </div>
      {c.reviewFlags.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Review flags on your case</CardTitle></CardHeader>
          <ul className="divide-y divide-line-2">
            {c.reviewFlags.map((f) => {
              const t = c.market.reviewTriggers.find((x) => x.key === f.key);
              return (
                <li key={f.id} className="flex gap-3 px-5 py-4">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600" />
                  <div><p className="text-[14px] font-medium">{t?.label ?? f.key}</p><p className="text-[13px] text-slate">{t?.description}</p></div>
                </li>
              );
            })}
          </ul>
        </Card>
      )}
      <Card>
        <CardHeader><CardTitle>Workflow</CardTitle><span className="text-[12px] text-slate">{c.market.brand}</span></CardHeader>
        <ul className="divide-y divide-line-2">
          {c.stagesView.map((s) => (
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
