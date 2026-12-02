import type { Metadata } from "next";
import { CtaBand } from "@/components/marketing/cta-band";
import { PageHero, Section, SectionHeading } from "@/components/marketing/section";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = { title: "About", description: "LAND IT. is building global infrastructure for establishing and operating businesses in new markets." };

const principles = [
  { t: "Simple on the surface", b: "Establishing a company abroad is complex. Our job is to keep that complexity behind the scenes and show you only what you need to act on." },
  { t: "Transparent by default", b: "Itemized costs, clear owners for every step, and honest flags for anything that may require you in person." },
  { t: "Professionals where it matters", b: "We coordinate. Authorized professionals perform legal acts. Authorities and banks make their own decisions." },
  { t: "Secure by design", b: "Private document storage, least-privilege access and audit trails are foundations, not features." },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow={<span className="eyebrow">About LAND IT.</span>}
        title={<>Don’t just enter a market. <span className="text-slate-2">Land your business.</span></>}
        description="LAND IT. is building a global platform for business formation, banking assistance, corporate administration and compliance — starting with Mexico."
      />
      <Section>
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
          <SectionHeading eyebrow="Mission" title="Make establishing a business abroad feel like opening a fintech account." />
          <div data-reveal="stagger" style={{ "--d": "200ms" } as React.CSSProperties} className="space-y-5 text-[17px] leading-relaxed text-slate">
            <p>Founders, investors and international companies should be able to establish a legal presence in a new country without coordinating a dozen providers across languages, time zones and paperwork.</p>
            <p>We bring the process into one guided platform: structure, verification, incorporation, registrations, banking assistance and ongoing compliance — with every step visible and every cost itemized.</p>
          </div>
        </div>
      </Section>
      <Section tone="mist">
        <SectionHeading eyebrow="Principles" title="How we build." />
        <div data-reveal="stagger" className="mt-12 grid gap-4 md:grid-cols-2">
          {principles.map((p, i) => (
            <div key={p.t} data-spotlight className="rounded-[var(--radius-xl)] border border-line bg-white p-7 transition-[box-shadow,translate] duration-500 ease-[var(--ease-spring)] hover:-translate-y-1 hover:shadow-card">
              <span className="font-mono text-xs text-slate-2">0{i + 1}</span>
              <h3 className="mt-4 text-[18px] font-semibold tracking-[-0.02em]">{p.t}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-slate">{p.b}</p>
            </div>
          ))}
        </div>
      </Section>
      <Section>
        <div data-reveal="up" className="rounded-[var(--radius-xl)] border border-line p-8 md:p-10">
          <p className="eyebrow">What we are not</p>
          <p className="mt-4 max-w-3xl text-[17px] leading-relaxed">{siteConfig.legalDisclaimer}</p>
        </div>
      </Section>
      <CtaBand />
      <div className="h-3 md:h-5" />
    </>
  );
}
