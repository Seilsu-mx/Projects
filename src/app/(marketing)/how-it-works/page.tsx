import type { Metadata } from "next";
import { Clock, FileText } from "lucide-react";
import { CtaBand } from "@/components/marketing/cta-band";
import { PageHero, Section } from "@/components/marketing/section";
import { ActorTag, ModeTag, actorMeta } from "@/components/workflow/labels";
import { mexico } from "@/config/markets/mexico";
import { SplitWords, delay } from "@/components/motion/split-words";
import type { StepActor } from "@/config/markets/types";

export const metadata: Metadata = { title: "How it works", description: "The full incorporation process in Mexico, stage by stage, with who does what." };

const phases = [
  { n: "01", title: "Choose", stages: ["account_created", "corporate_structure"], body: "Create your account and define your company. A professional reviews the structure." },
  { n: "02", title: "Verify", stages: ["kyc_verification", "power_of_attorney"], body: "Verify identities and prepare powers of attorney, apostilles and translations." },
  { n: "03", title: "Incorporate", stages: ["name_authorization", "legal_documentation", "notarial_incorporation", "commercial_registry"], body: "Professionals and authorities formalize your company." },
  { n: "04", title: "Activate", stages: ["tax_registration", "electronic_signature", "banking_assistance", "company_activated"], body: "Register for taxes, obtain the e.firma and prepare to operate." },
];

export default function HowItWorksPage() {
  const byKey = Object.fromEntries(mexico.workflow.map((s) => [s.key, s]));
  return (
    <>
      <PageHero
        eyebrow={<span className="eyebrow">How it works · Mexico</span>}
        title={<>Twelve stages. <span className="text-slate-2">One clear path.</span></>}
        description="Every stage shows who is responsible, what documents are needed and whether it may require physical attendance. Timelines are indicative; your case manager confirms real estimates."
      >
        <ul className="flex flex-wrap gap-2">
          {(Object.keys(actorMeta) as StepActor[]).map((a) => <ActorTag key={a} actor={a} />)}
          <ModeTag mode="in_person_possible" />
          <ModeTag mode="in_person_required" />
        </ul>
      </PageHero>

      <Section>
        <div className="space-y-20 md:space-y-28">
          {phases.map((p) => (
            <div key={p.n} className="grid gap-8 lg:grid-cols-[320px_1fr] lg:gap-16">
              <div className="lg:sticky lg:top-24 lg:self-start">
                <span data-reveal="fade" className="font-mono text-sm text-slate-2">{p.n}</span>
                <h2 data-reveal="words" className="mt-2 text-h2 font-semibold"><SplitWords>{p.title}</SplitWords></h2>
                <p data-reveal="up" style={delay(150)} className="mt-4 text-[16px] leading-relaxed text-slate">{p.body}</p>
              </div>
              <ol data-reveal="stagger" className="space-y-3">
                {p.stages.map((k) => {
                  const s = byKey[k];
                  return (
                    <li key={k} data-spotlight className="rounded-[var(--radius-lg)] border border-line bg-white p-6 shadow-soft transition-[box-shadow,translate] duration-500 ease-[var(--ease-spring)] hover:-translate-y-0.5 hover:shadow-card">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                        <span className="grid size-7 place-items-center rounded-full border border-line font-mono text-[11px]">{s.order}</span>
                        <h3 className="flex-1 text-[17px] font-semibold tracking-[-0.015em]">{s.title}</h3>
                        <ModeTag mode={s.mode} />
                        <ActorTag actor={s.actor} />
                      </div>
                      <p className="mt-3 text-[14.5px] leading-relaxed text-slate">{s.description}</p>
                      <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-t border-line-2 pt-4 text-[13px] text-slate">
                        <span className="inline-flex items-center gap-1.5"><Clock className="size-3.5" /> {s.indicativeTimeline}</span>
                        {s.requiredDocuments.length > 0 && (
                          <span className="inline-flex items-start gap-1.5"><FileText className="mt-0.5 size-3.5 shrink-0" /> {s.requiredDocuments.join(" · ")}</span>
                        )}
                        {s.requiresEvidence && <span className="text-ink-2">Completed only with documentary evidence</span>}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}
        </div>
      </Section>

      <CtaBand />
      <div className="h-3 md:h-5" />
    </>
  );
}
