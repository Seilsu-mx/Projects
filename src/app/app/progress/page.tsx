import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { NoCase } from "@/components/app/no-case";
import { IncorporationTracker } from "@/components/workflow/tracker";
import { requireUser } from "@/server/guards";
import { getActiveCase } from "@/server/customer/queries";

export const metadata: Metadata = { title: "Progress" };

export default async function ProgressPage() {
  const user = await requireUser();
  const c = await getActiveCase(user.id);
  return (
    <div className="space-y-8">
      <PageHeader eyebrow={c?.reference} title="Incorporation progress" description="Every stage, who is responsible and what comes next. Government and notarial stages are marked complete only with documentary evidence." />
      {c ? <IncorporationTracker stages={c.stagesView} /> : <NoCase />}
    </div>
  );
}
