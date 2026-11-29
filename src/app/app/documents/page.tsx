import type { Metadata } from "next";
import { Eye, Lock, RefreshCw, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/app/page-header";
import { DocStatusBadge } from "@/components/workflow/status";
import { sampleDocuments } from "@/lib/sample-data";
import { mexico } from "@/config/markets/mexico";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Documents" };

export default function DocumentsPage() {
  const cats = mexico.documentCategories.filter((c) => sampleDocuments.some((d) => d.category === c.key));
  return (
    <div className="space-y-8">
      <PageHeader
        title="Documents"
        description="Upload, track and replace documents for your company and shareholders."
        actions={<Button size="sm" title="Uploads use mock storage in development"><Upload /> Upload document</Button>}
      />
      <div className="flex items-start gap-3 rounded-[var(--radius-lg)] border border-line bg-mist-2 px-4 py-3 text-[13px] text-slate">
        <Lock className="mt-0.5 size-4 shrink-0 text-ink" />
        <p>Files are stored privately and are never available at public URLs. Your case team views them through signed links that expire after a few minutes, and every view is logged.</p>
      </div>
      {cats.map((cat) => (
        <section key={cat.key}>
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="text-[15px] font-semibold tracking-[-0.01em]">{cat.label}</h2>
            <p className="hidden text-[12.5px] text-slate sm:block">{cat.description}</p>
          </div>
          <Card className="overflow-hidden">
            <div className="hidden grid-cols-[1.6fr_1fr_1fr_1fr_120px] gap-4 border-b border-line-2 bg-mist-2 px-5 py-2.5 text-[12px] font-medium text-slate md:grid">
              <span>Document</span><span>Status</span><span>Uploaded</span><span>Expires</span><span className="text-right">Actions</span>
            </div>
            <ul className="divide-y divide-line-2">
              {sampleDocuments.filter((d) => d.category === cat.key).map((d) => (
                <li key={d.id} className="grid gap-2 px-5 py-4 md:grid-cols-[1.6fr_1fr_1fr_1fr_120px] md:items-center md:gap-4">
                  <div>
                    <p className="text-[14px] font-medium">{d.name}</p>
                    <p className="text-[12.5px] text-slate">{d.owner}</p>
                    {d.rejectionReason && <p className="mt-1.5 text-[12.5px] text-red-700">{d.rejectionReason}</p>}
                  </div>
                  <div><DocStatusBadge status={d.status} /></div>
                  <span className="text-[13px] text-slate">{d.uploadedAt ? formatDate(d.uploadedAt) : "—"}</span>
                  <span className="text-[13px] text-slate">{d.expiresOn ? formatDate(d.expiresOn) : "—"}</span>
                  <div className="flex gap-1.5 md:justify-end">
                    {d.status === "PENDING" && <Button size="sm" variant="secondary"><Upload /> Upload</Button>}
                    {d.status === "REJECTED" && <Button size="sm"><RefreshCw /> Replace</Button>}
                    {d.uploadedAt && d.status !== "REJECTED" && <Button size="sm" variant="ghost" aria-label="Preview"><Eye /> Preview</Button>}
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </section>
      ))}
    </div>
  );
}
