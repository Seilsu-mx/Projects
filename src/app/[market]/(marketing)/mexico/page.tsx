import type { Metadata } from "next";
import Link from "@/components/routing/link";
import { AlertTriangle, ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CtaBand } from "@/components/marketing/cta-band";
import { LiveDot, PageHero, Pill, Section, SectionHeading } from "@/components/marketing/section";
import { mexico } from "@/config/markets/mexico";
import { plannedMarkets } from "@/config/markets";

export const metadata: Metadata = { title: "LAND IT Mexico", description: "Establish a legally incorporated company in Mexico from anywhere in the world." };

export default function MexicoPage() {
  return (
    <>
      <PageHero
        eyebrow={<Pill><LiveDot /><span className="font-medium">LAND IT Mexico</span><span className="text-slate">· Live market</span></Pill>}
        title={<>Mexico, <span className="text-slate-2">made navigable.</span></>}
        description="One of the world’s largest economies, close to North American markets. Establishing a company here involves several authorities and professionals — LAND IT. puts them in one guided process."
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button asChild size="lg"><Link href="/sign-up">Start your Mexican company <ArrowRight /></Link></Button>
          <Button asChild size="lg" variant="secondary"><Link href="/how-it-works">See the process</Link></Button>
        </div>
      </PageHero>

      <Section>
        <SectionHeading eyebrow="Legal structures" title="Four common entity types." description="A short orientation, not legal advice. Your final structure is always validated by an authorized professional based on your full information." />
        <div data-reveal="stagger" className="mt-12 grid gap-4 md:grid-cols-2">
          {mexico.entityTypes.map((e) => (
            <article key={e.code} data-spotlight className="flex flex-col rounded-[var(--radius-xl)] border border-line bg-white p-7 shadow-soft transition-[box-shadow,translate] duration-500 ease-[var(--ease-spring)] hover:-translate-y-1 hover:shadow-card">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-[22px] font-semibold tracking-[-0.025em]">{e.shortName}</h3>
                  <p className="mt-1 text-[13px] text-slate">{e.name}</p>
                </div>
                <span className="shrink-0 rounded-full border border-line px-2.5 py-1 font-mono text-[11px] text-slate">
                  Min. {e.minShareholders} {e.minShareholders === 1 ? "shareholder" : "shareholders"}
                </span>
              </div>
              <p className="mt-5 text-[15px] leading-relaxed">{e.summary}</p>
              <p className="mt-3 text-[14px] leading-relaxed text-slate"><span className="font-medium text-ink">Often considered for: </span>{e.bestFor}</p>
              <ul className="mt-5 space-y-2 border-t border-line-2 pt-5">
                {e.considerations.map((c) => (
                  <li key={c} className="flex gap-2.5 text-[13.5px] leading-snug text-ink-2">
                    <Check className="mt-0.5 size-3.5 shrink-0 text-slate" strokeWidth={2.25} />{c}
                  </li>
                ))}
              </ul>
              <p className="mt-auto pt-5 text-[12.5px] text-slate">
                Corporate shareholders: {e.allowsCorporateShareholders ? "Allowed" : "Not allowed"}
              </p>
            </article>
          ))}
        </div>
      </Section>

      <Section tone="mist">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
          <SectionHeading eyebrow="What we check" title="The details that slow companies down — surfaced early." description="When any of these apply to your case, it is routed to manual professional review before anything is filed." />
          <ul data-reveal="stagger" className="grid gap-3 sm:grid-cols-2">
            {mexico.reviewTriggers.map((t) => (
              <li key={t.key} className="rounded-[var(--radius-lg)] border border-line bg-white p-5">
                <AlertTriangle className="size-4 text-amber-600" strokeWidth={1.8} />
                <p className="mt-3 text-[14.5px] font-semibold tracking-[-0.01em]">{t.label}</p>
                <p className="mt-1 text-[13.5px] leading-relaxed text-slate">{t.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section>
        <div data-reveal="up" className="flex flex-col justify-between gap-8 rounded-[var(--radius-xl)] border border-line p-8 md:flex-row md:items-center md:p-10">
          <div>
            <p className="eyebrow">Beyond Mexico</p>
            <h2 className="mt-3 text-[26px] font-semibold tracking-[-0.03em]">Built to be global from day one.</h2>
            <p className="mt-2 max-w-lg text-[15px] text-slate">Future markets are planned. We’ll announce each one when its local professional network and workflows are ready.</p>
          </div>
          <ul className="flex flex-wrap gap-2">
            {plannedMarkets.map((m) => (
              <li key={m.code} className="rounded-full border border-dashed border-[#d4d7dc] px-3 py-1.5 text-[13px] text-slate">{m.brand}</li>
            ))}
          </ul>
        </div>
      </Section>

      <CtaBand />
      <div className="h-3 md:h-5" />
    </>
  );
}
