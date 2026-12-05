import type { Metadata } from "next";
import Link from "@/components/routing/link";
import { Eye, FolderOpen, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState, PageHeader } from "@/components/app/page-header";
import { AddDocumentForm, DocumentUploadButton } from "@/components/app/document-upload";
import { DocStatusBadge } from "@/components/workflow/status";
import { defaultMarket } from "@/config/markets";
import { requireUser } from "@/server/guards";
import { getActiveCompany, getDocuments } from "@/server/customer/queries";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Documents" };

export default async function DocumentsPage() {
  const user = await requireUser();
  const [company, docs] = await Promise.all([getActiveCompany(user.id), getDocuments(user.id)]);
  const market = defaultMarket;

  if (!company) {
    return (
      <div className="space-y-8">
        <PageHeader title="Documents" />
        <EmptyState Icon={FolderOpen} title="No documents yet" description="Complete onboarding and your company structure. We’ll then list exactly which documents your case needs." action={<Button asChild><Link href="/app/onboarding">Start onboarding</Link></Button>} />
      </div>
    );
  }

  const cats = market.documentCategories.filter((c) => docs.some((d) => d.category === c.key));
  return (
    <div className="space-y-8">
      <PageHeader title="Documents" description="Upload, track and replace documents for your company and shareholders." actions={<AddDocumentForm categories={market.documentCategories} />} />
      <div className="flex items-start gap-3 rounded-[var(--radius-lg)] border border-line bg-mist-2 px-4 py-3 text-[13px] text-slate">
        <Lock className="mt-0.5 size-4 shrink-0 text-ink" />
        <p>Files are stored privately and are never available at public URLs. Previews open through signed links that expire within minutes, and every view is logged.</p>
      </div>
      {docs.length === 0 && (
        <EmptyState Icon={FolderOpen} title="Your document list appears after you submit your structure" description="Submit your company structure for review and we’ll generate the required documents for each shareholder." action={<Button asChild variant="secondary"><Link href="/app/company">Open company builder</Link></Button>} />
      )}
      {cats.map((cat) => (
        <section key={cat.key}>
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="text-[15px] font-semibold tracking-[-0.01em]">{cat.label}</h2>
            <p className="hidden text-[12.5px] text-slate sm:block">{cat.description}</p>
          </div>
          <Card className="overflow-hidden">
            <div className="hidden grid-cols-[1.6fr_1fr_1fr_1fr_150px] gap-4 border-b border-line-2 bg-mist-2 px-5 py-2.5 text-[12px] font-medium text-slate md:grid">
              <span>Document</span><span>Status</span><span>Uploaded</span><span>Expires</span><span className="text-right">Actions</span>
            </div>
            <ul className="divide-y divide-line-2">
              {docs.filter((d) => d.category === cat.key).map((d) => (
                <li key={d.id} className="grid gap-2 px-5 py-4 md:grid-cols-[1.6fr_1fr_1fr_1fr_150px] md:items-center md:gap-4">
                  <div>
                    <p className="text-[14px] font-medium">{d.label}{d.required && <span className="ml-1 text-danger" title="Required">*</span>}</p>
                    <p className="text-[12.5px] text-slate">{d.shareholder?.fullName ?? "Company"}{d.originalName && ` · ${d.originalName}`}</p>
                    {d.status === "REJECTED" && d.rejectionReason && <p className="mt-1.5 text-[12.5px] text-red-700">{d.rejectionReason}</p>}
                  </div>
                  <div><DocStatusBadge status={d.status} /></div>
                  <span className="text-[13px] text-slate">{d.uploadedAt ? formatDate(d.uploadedAt.toISOString()) : "—"}</span>
                  <span className="text-[13px] text-slate">{d.expiresOn ? formatDate(d.expiresOn.toISOString()) : "—"}</span>
                  <div className="flex flex-wrap items-start gap-1.5 md:justify-end">
                    {d.storageKey && (
                      <Button asChild size="sm" variant="ghost"><a href={`/app/documents/${d.id}/view`} target="_blank" rel="noopener noreferrer"><Eye /> Preview</a></Button>
                    )}
                    {d.status !== "APPROVED" && d.status !== "UNDER_REVIEW" && <DocumentUploadButton documentId={d.id} replace={d.status === "REJECTED" || d.status === "EXPIRED" || !!d.storageKey} />}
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
