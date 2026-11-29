import type { Metadata } from "next";
import { Check, X } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Button } from "@/components/ui/button";
import { DocStatusBadge } from "@/components/workflow/status";
import { sampleDocuments } from "@/lib/sample-data";
import { requirePermission } from "@/server/guards";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Document review" };

export default async function DocumentReviewPage() {
  await requirePermission("documents:review");
  const queue = sampleDocuments.filter((d) => d.status === "UPLOADED" || d.status === "UNDER_REVIEW");
  return (
    <div className="space-y-6">
      <PageHeader title="Document review" description="Approve or reject uploads with a reason. Rejections notify the customer and request a replacement." />
      <div className="overflow-hidden rounded-[var(--radius-lg)] border border-line bg-white shadow-soft">
        <ul className="divide-y divide-line-2">
          {queue.map((d) => (
            <li key={d.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
              <div className="min-w-0 flex-1"><p className="text-[14px] font-medium">{d.name}</p><p className="text-[12.5px] text-slate">{d.owner} · LI-MX-SAMPLE-0001 · uploaded {d.uploadedAt && formatDate(d.uploadedAt)}</p></div>
              <DocStatusBadge status={d.status} />
              <div className="flex gap-1.5"><Button size="sm" variant="secondary"><X /> Reject</Button><Button size="sm"><Check /> Approve</Button></div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
