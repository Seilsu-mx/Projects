import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { NoCase } from "@/components/app/no-case";
import { IncorporationTracker } from "@/components/workflow/tracker";
import { requireUser } from "@/server/guards";
import { getActiveCase } from "@/server/customer/queries";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Progress" };

export default async function ProgressPage() {
  const user = await requireUser();
  const c = await getActiveCase(user.id);
  return (
    <div className="space-y-8">
      <PageHeader eyebrow={c?.reference} title="Incorporation progress" description="Every stage, who is responsible and what comes next. Government and notarial stages are marked complete only with documentary evidence." />
      {c && c.notes.length > 0 && (
        <section className="rounded-[var(--radius-lg)] border border-line bg-white p-5 shadow-soft">
          <h2 className="text-[15px] font-semibold">Updates from your case team</h2>
          <ul className="mt-3 divide-y divide-line-2">
            {c.notes.map((n) => (
              <li key={n.id} className="py-3">
                <p className="whitespace-pre-wrap text-[14px] leading-relaxed">{n.body}</p>
                <p className="mt-1 text-[12px] text-slate">{n.author.name ?? "LAND IT. team"} · {formatDate(n.createdAt.toISOString())}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
      {c ? <IncorporationTracker stages={c.stagesView} /> : <NoCase />}
    </div>
  );
}
