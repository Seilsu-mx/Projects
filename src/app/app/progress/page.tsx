import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { IncorporationTracker } from "@/components/workflow/tracker";
import { sampleCase } from "@/lib/sample-data";

export const metadata: Metadata = { title: "Progress" };

export default function ProgressPage() {
  return (
    <div className="space-y-8">
      <PageHeader eyebrow={sampleCase.reference} title="Incorporation progress" description="Every stage, who is responsible and what comes next. Government and notarial stages are marked complete only with documentary evidence." />
      <IncorporationTracker stages={sampleCase.stages} />
    </div>
  );
}
