import Link from "@/components/routing/link";
import { ArrowRight, Check, X } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CtaBand } from "@/components/marketing/cta-band";
import { PageHero, Pill, Section, SectionHeading } from "@/components/marketing/section";
import { ActorTag, ModeTag } from "@/components/workflow/labels";
import { defaultMarket } from "@/config/markets";

export type ProductPageProps = {
  brand: string;
  title: React.ReactNode;
  description: string;
  features: { Icon: LucideIcon; title: string; body: string }[];
  included: string[];
  notIncluded: string[];
  stageKeys: string[];
  stagesTitle: string;
  visual?: React.ReactNode;
};

export function ProductPage({ brand, title, description, features, included, notIncluded, stageKeys, stagesTitle, visual }: ProductPageProps) {
  const stages = defaultMarket.workflow.filter((s) => stageKeys.includes(s.key));
  return (
    <>
      <PageHero
        eyebrow={
          <Pill>
            <span className="rounded-full bg-ink px-2 py-0.5 text-[11px] font-medium text-white">{brand}</span>
            <span className="text-slate">Available in Mexico</span>
          </Pill>
        }
        title={title}
        description={description}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button asChild size="lg" className="group">
            <Link href="/sign-up">
              Start your company <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="secondary">
            <Link href="/pricing">View pricing</Link>
          </Button>
        </div>
      </PageHero>

      {visual && (
        <div data-reveal="scale" className="container-page -mt-px pt-16">{visual}</div>
      )}

      <Section>
        <div data-reveal="stagger" className="grid gap-px overflow-hidden rounded-[var(--radius-xl)] border border-line bg-line md:grid-cols-2 lg:grid-cols-3">
          {features.map(({ Icon, title, body }) => (
            <div key={title} data-spotlight className="group bg-white p-7">
              <span className="grid size-10 place-items-center rounded-xl border border-line bg-white shadow-soft transition-transform duration-500 ease-[var(--ease-spring)] group-hover:-translate-y-0.5 group-hover:rotate-[-6deg]">
                <Icon className="size-[18px]" strokeWidth={1.6} />
              </span>
              <h3 className="mt-6 text-[16px] font-semibold tracking-[-0.015em]">{title}</h3>
              <p className="mt-2 text-[14.5px] leading-relaxed text-slate">{body}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section tone="mist">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <SectionHeading eyebrow="Scope" title="What’s included — and what isn’t." description="Clear boundaries build trust. Here is exactly where our coordination starts and stops." />
            <div data-reveal="up" style={{ "--d": "250ms" } as React.CSSProperties} className="mt-10 grid gap-6 sm:grid-cols-2">
              <div>
                <p className="mb-3 text-[13px] font-semibold">Included</p>
                <ul className="space-y-2.5">
                  {included.map((i) => (
                    <li key={i} className="flex gap-2.5 text-[14px] leading-snug">
                      <Check className="mt-0.5 size-4 shrink-0 text-accent-ink" strokeWidth={2.25} /> {i}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="mb-3 text-[13px] font-semibold">Not something we do</p>
                <ul className="space-y-2.5">
                  {notIncluded.map((i) => (
                    <li key={i} className="flex gap-2.5 text-[14px] leading-snug text-slate">
                      <X className="mt-0.5 size-4 shrink-0 text-slate-2" strokeWidth={2} /> {i}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
          <div>
            <p data-reveal="fade" className="eyebrow mb-4">{stagesTitle}</p>
            <ol data-reveal="stagger" className="overflow-hidden rounded-[var(--radius-lg)] border border-line bg-white shadow-soft">
              {stages.map((s) => (
                <li key={s.key} className="border-b border-line-2 px-5 py-4 transition-colors last:border-0 hover:bg-mist-2">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                    <span className="font-mono text-[11px] text-slate-2">{String(s.order).padStart(2, "0")}</span>
                    <span className="flex-1 text-[14.5px] font-medium">{s.title}</span>
                    <ModeTag mode={s.mode} />
                    <ActorTag actor={s.actor} />
                  </div>
                  <p className="mt-1.5 pl-7 text-[13.5px] leading-relaxed text-slate">{s.description}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Section>

      <div className="h-20 md:h-28" />
      <CtaBand />
      <div className="h-3 md:h-5" />
    </>
  );
}
