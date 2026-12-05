import Link from "@/components/routing/link";
import { ArrowRight, Building2, CheckCircle2, FileWarning, ListChecks, MessageSquare, UploadCloud } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { FormAlert } from "@/components/ui/form-bits";
import { DocStatusBadge, StageStatusBadge } from "@/components/workflow/status";
import { ActorTag } from "@/components/workflow/labels";
import { requireUser } from "@/server/guards";
import { getActiveCase, getActiveCompany, getDocuments, getOrCreateCustomer } from "@/server/customer/queries";
import { cn } from "@/lib/utils";

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ submitted?: string }> }) {
  const user = await requireUser();
  const { submitted } = await searchParams;
  const [customer, company, c, docs] = await Promise.all([getOrCreateCustomer(user.id), getActiveCompany(user.id), getActiveCase(user.id), getDocuments(user.id)]);
  const firstName = (customer.legalName ?? user.name ?? "there").split(" ")[0];

  if (!c) {
    const onboarded = customer.onboardingDraft?.step === "done";
    const steps = [
      { done: true, title: "Create your account", body: "Email confirmed.", href: null },
      { done: onboarded, title: "Tell us about you and your business", body: "Personal details and your plans. About 5 minutes.", href: "/app/onboarding", Icon: ListChecks },
      { done: false, title: "Configure your company", body: "Structure, shareholders, capital and legal representative.", href: "/app/company", Icon: Building2 },
      { done: false, title: "Upload documents", body: "We’ll list exactly what your case needs.", href: "/app/documents", Icon: UploadCloud },
    ];
    const nextIdx = steps.findIndex((s) => !s.done);
    return (
      <div className="space-y-8">
        <div>
          <p className="text-[14px] text-slate">Welcome, {firstName}</p>
          <h1 className="mt-1 text-[28px] font-semibold tracking-[-0.035em]">Let’s land your company.</h1>
          <p className="mt-2 max-w-xl text-[15px] text-slate">Three steps to open your case. Save anytime and pick up where you left off.</p>
        </div>
        <ol className="grid gap-3">
          {steps.map((s, i) => (
            <li key={s.title} className={cn("flex items-center gap-4 rounded-[var(--radius-lg)] border bg-white p-5", i === nextIdx ? "border-ink shadow-card" : "border-line")}>
              <span className={cn("grid size-9 shrink-0 place-items-center rounded-full border text-[13px] font-medium", s.done ? "border-ink bg-ink text-accent" : i === nextIdx ? "border-ink" : "border-line text-slate")}>
                {s.done ? <CheckCircle2 className="size-4" /> : i + 1}
              </span>
              <div className="flex-1">
                <p className={cn("text-[15px] font-medium", !s.done && i !== nextIdx && "text-slate")}>{s.title}</p>
                <p className="text-[13px] text-slate">{s.body}</p>
              </div>
              {i === nextIdx && s.href && <Button asChild size="sm"><Link href={s.href}>{company && i === 2 ? "Continue" : "Start"} <ArrowRight /></Link></Button>}
            </li>
          ))}
        </ol>
      </div>
    );
  }

  const stages = c.stagesView;
  const done = stages.filter((s) => s.status === "COMPLETED").length;
  const current = stages.find((s) => s.status !== "COMPLETED") ?? stages[stages.length - 1];
  const action = stages.find((s) => s.status === "WAITING_FOR_CLIENT");
  const upcoming = stages.filter((s) => s.order >= current.order).slice(0, 5);
  const attentionDocs = docs.filter((d) => d.status === "REJECTED" || d.status === "PENDING" || d.status === "EXPIRED").slice(0, 5);
  const entity = c.market.entityTypes.find((e) => e.code === c.company.entityTypeCode);
  const companyName = c.company.approvedName ?? c.company.namePreferences[0] ?? "Your company";

  return (
    <div className="space-y-8">
      {submitted && <FormAlert tone="success">Your structure was submitted. Case {c.reference} is open and a professional is reviewing it.</FormAlert>}
      <div>
        <p className="text-[14px] text-slate">Good to see you, {firstName}</p>
        <h1 className="mt-1 text-[28px] font-semibold tracking-[-0.035em]">Your company is on its way.</h1>
      </div>

      <Card className="overflow-hidden">
        <div className="grid lg:grid-cols-[1.4fr_1fr]">
          <div className="p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-slate-2">{c.reference}</p>
                <h2 className="mt-1 text-[20px] font-semibold tracking-[-0.025em]">{companyName}{entity && `, ${entity.shortName}`}</h2>
                <p className="mt-1 text-[13px] text-slate">{c.market.brand} · Case manager: {c.caseManager?.name ?? "Being assigned"}</p>
              </div>
              <StageStatusBadge status={current.status} />
            </div>
            <div className="mt-6">
              <div className="flex justify-between text-[12.5px] text-slate">
                <span>Stage {current.order} of {stages.length} · {current.title}</span>
                <span className="font-mono">{Math.round((done / stages.length) * 100)}%</span>
              </div>
              <div className="mt-2 grid gap-1" style={{ gridTemplateColumns: `repeat(${stages.length}, minmax(0, 1fr))` }}>
                {stages.map((s) => (
                  <span key={s.key} title={`${s.title}`} className={cn("h-2 rounded-full", s.status === "COMPLETED" ? "bg-ink" : s.status === "WAITING_FOR_CLIENT" ? "bg-accent" : ["UNDER_REVIEW", "WAITING_FOR_AUTHORITY", "IN_PROGRESS"].includes(s.status) ? "bg-amber-300" : "bg-line")} />
                ))}
              </div>
            </div>
          </div>
          {action ? (
            <div className="border-t border-line-2 bg-[#fbfef6] p-6 lg:border-t-0 lg:border-l">
              <p className="font-mono text-[11px] uppercase tracking-wider text-accent-ink">Your next action</p>
              <p className="mt-2 text-[16px] font-semibold tracking-[-0.015em]">{action.title}</p>
              <p className="mt-1 text-[13.5px] leading-relaxed text-slate">{action.nextAction}</p>
              <Button asChild size="sm" className="mt-5"><Link href={action.key === "kyc_verification" ? "/app/documents" : "/app/progress"}>Continue <ArrowRight /></Link></Button>
            </div>
          ) : (
            <div className="border-t border-line-2 bg-mist-2 p-6 lg:border-t-0 lg:border-l">
              <p className="font-mono text-[11px] uppercase tracking-wider text-slate">Nothing needed from you</p>
              <p className="mt-2 text-[14px] text-slate">Your case team is working on the current stage. We’ll notify you when something needs your attention.</p>
            </div>
          )}
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader><CardTitle>Upcoming stages</CardTitle><Link href="/app/progress" className="text-[13px] text-slate hover:text-ink">View all</Link></CardHeader>
          <ul className="divide-y divide-line-2">
            {upcoming.map((s) => (
              <li key={s.key} className="flex flex-wrap items-center gap-x-3 gap-y-1.5 px-5 py-3.5">
                <span className="font-mono text-[11px] text-slate-2">{String(s.order).padStart(2, "0")}</span>
                <span className="flex-1 text-[14px] font-medium">{s.title}</span>
                <ActorTag actor={s.actor} />
                <StageStatusBadge status={s.status} />
              </li>
            ))}
          </ul>
        </Card>
        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Documents needing attention</CardTitle><Link href="/app/documents" className="text-[13px] text-slate hover:text-ink">Open</Link></CardHeader>
            {attentionDocs.length ? (
              <ul className="divide-y divide-line-2">
                {attentionDocs.map((d) => (
                  <li key={d.id} className="flex items-center gap-3 px-5 py-3">
                    <FileWarning className="size-4 shrink-0 text-slate" strokeWidth={1.75} />
                    <div className="min-w-0 flex-1"><p className="truncate text-[13.5px] font-medium">{d.label}</p><p className="truncate text-[12px] text-slate">{d.shareholder?.fullName ?? "Company"}</p></div>
                    <DocStatusBadge status={d.status} />
                  </li>
                ))}
              </ul>
            ) : (
              <CardBody><p className="text-[13.5px] text-slate">All caught up.</p></CardBody>
            )}
          </Card>
          {c.reviewFlags.length > 0 && (
            <Card>
              <CardBody className="space-y-3">
                <p className="text-[13px] font-semibold">Flagged for professional review</p>
                <ul className="flex flex-wrap gap-1.5">
                  {c.reviewFlags.map((f) => (
                    <li key={f.id} className="rounded-md border border-amber-200 bg-amber-50 px-2 py-1 text-[12px] text-amber-900">{c.market.reviewTriggers.find((t) => t.key === f.key)?.label ?? f.key}</li>
                  ))}
                </ul>
                <Link href="/app/support" className="inline-flex items-center gap-1.5 pt-1 text-[13px] font-medium"><MessageSquare className="size-3.5" /> Ask your case team</Link>
              </CardBody>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
