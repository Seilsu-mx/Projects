import type { Metadata } from "next";
import Link from "@/components/routing/link";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { CtaBand } from "@/components/marketing/cta-band";
import { PageHero, Section } from "@/components/marketing/section";
import { faqGroups } from "@/config/faq";

export const metadata: Metadata = { title: "FAQ", description: "Answers about incorporating a company in Mexico with LAND IT." };

export default function FaqPage() {
  return (
    <>
      <PageHero eyebrow={<span className="eyebrow">FAQ</span>} title="Questions, answered plainly." description="General information to help you plan. It is not legal or tax advice." />
      <Section>
        <div className="grid gap-12 lg:grid-cols-[220px_1fr] lg:gap-20">
          <nav aria-label="FAQ sections" className="hidden lg:block">
            <ul className="sticky top-24 space-y-2 text-[14px]">
              {faqGroups.map((g) => (
                <li key={g.title}><a href={`#${slug(g.title)}`} className="text-slate transition-colors hover:text-ink">{g.title}</a></li>
              ))}
            </ul>
          </nav>
          <div className="space-y-16">
            {faqGroups.map((g) => (
              <div key={g.title} id={slug(g.title)} data-reveal="up" className="scroll-mt-24">
                <h2 className="text-[13px] font-medium text-slate">{g.title}</h2>
                <Accordion type="single" collapsible className="mt-2 border-t border-line">
                  {g.items.map((it, i) => (
                    <AccordionItem key={it.q} value={`${slug(g.title)}-${i}`}>
                      <AccordionTrigger>{it.q}</AccordionTrigger>
                      <AccordionContent>{it.a}</AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            ))}
            <p className="text-[14px] text-slate">Still have a question? <Link href="/contact" className="font-medium text-ink underline underline-offset-4">Contact us</Link>.</p>
          </div>
        </div>
      </Section>
      <CtaBand />
      <div className="h-3 md:h-5" />
    </>
  );
}

function slug(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}
