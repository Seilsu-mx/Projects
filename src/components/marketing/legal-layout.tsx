import { AlertTriangle } from "lucide-react";

export function LegalDocument({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <div className="container-page py-16 md:py-24">
      <div className="mx-auto max-w-3xl">
        <p className="eyebrow">Legal</p>
        <h1 className="mt-4 text-h1 font-semibold">{title}</h1>
        <p className="mt-4 text-[14px] text-slate">Last updated: {updated}</p>
        <div className="mt-8 flex gap-3 rounded-[var(--radius-lg)] border border-amber-200 bg-amber-50 p-4 text-[14px] leading-relaxed text-amber-900">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <p><strong className="font-semibold">Draft for development.</strong> This document is a structural placeholder and has not been reviewed by counsel. It must be replaced with a version approved by qualified Mexican legal advisors before launch.</p>
        </div>
        <article className="prose-legal mt-10">{children}</article>
      </div>
    </div>
  );
}
