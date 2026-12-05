import type { Metadata } from "next";
import { FileStack } from "lucide-react";
import Link from "@/components/routing/link";
import { EmptyState, PageHeader } from "@/components/app/page-header";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { DocStatusBadge } from "@/components/workflow/status";
import { ReviewForm } from "@/components/admin/case-forms";
import { requirePermission } from "@/server/guards";
import { mpath, requestMarket } from "@/server/market";
import { listRecentReviews, listReviewQueue } from "@/server/admin/queries";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Document review" };

function kb(n: number | null) {
  if (!n) return "";
  return n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`;
}

export default async function DocumentReviewPage() {
  await requirePermission("documents:review");
  const market = await requestMarket();
  const [queue, recent] = await Promise.all([listReviewQueue(market.code), listRecentReviews(market.code)]);
  const viewBase = await mpath("/app/documents");
  return (
    <div className="space-y-6">
      <PageHeader title="Document review" description="Open each file, then approve it or reject it with a reason. Rejections ask the customer for a replacement and show them your reason." />
      {queue.length ? (
        <Card>
          <CardHeader><CardTitle>Waiting for review</CardTitle><span className="text-[12px] text-slate">{queue.length} · oldest first</span></CardHeader>
          <ul className="divide-y divide-line-2">
            {queue.map((d) => {
              const kase = d.company?.cases[0];
              const owner = d.shareholder?.fullName ?? d.company?.customer.legalName ?? d.company?.customer.user.name ?? d.company?.customer.user.email;
              return (
                <li key={d.id} className="flex flex-wrap items-start gap-4 px-5 py-4">
                  <div className="min-w-0 flex-1">
                    <p className="text-[14px] font-medium">{d.label}</p>
                    <p className="mt-0.5 text-[12.5px] text-slate">
                      {owner}
                      {kase && <> · <Link href={`/admin/cases/${kase.id}`} className="font-mono underline-offset-2 hover:underline">{kase.reference}</Link></>}
                      {d.uploadedAt && ` · uploaded ${formatDate(d.uploadedAt.toISOString())}`}
                    </p>
                    <p className="mt-1 text-[12.5px]">
                      <a href={`${viewBase}/${d.id}/view`} target="_blank" rel="noreferrer" className="font-medium underline underline-offset-2">Open file</a>
                      <span className="text-slate"> · {d.originalName} {kb(d.sizeBytes)}</span>
                    </p>
                  </div>
                  <DocStatusBadge status={d.status} />
                  <ReviewForm documentId={d.id} />
                </li>
              );
            })}
          </ul>
        </Card>
      ) : (
        <EmptyState Icon={FileStack} title="Nothing to review" description="New uploads from customers appear here, oldest first." />
      )}
      {recent.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Recent decisions</CardTitle></CardHeader>
          <ul className="divide-y divide-line-2">
            {recent.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center gap-3 px-5 py-2.5 text-[13px]">
                <span className="w-24 shrink-0 text-[12px] text-slate">{formatDate(r.createdAt.toISOString())}</span>
                <span className="min-w-0 flex-1">{r.document.label}{r.reason && <span className="text-slate"> · {r.reason}</span>}</span>
                <span className="text-[12px] text-slate">{r.reviewer.name ?? r.reviewer.email}</span>
                <DocStatusBadge status={r.decision} />
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
