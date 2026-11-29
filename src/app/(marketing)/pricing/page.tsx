import type { Metadata } from "next";
import { CtaBand } from "@/components/marketing/cta-band";
import { PricingEstimator } from "@/components/marketing/pricing-estimator";
import { Section } from "@/components/marketing/section";
import { getPricingCatalog } from "@/server/pricing";

export const metadata: Metadata = { title: "Pricing", description: "Transparent packages for incorporating in Mexico, with every third-party cost itemized before checkout." };

export default async function PricingPage() {
  const catalog = await getPricingCatalog("MX");
  return (
    <>
      <section className="relative overflow-hidden">
        <div aria-hidden className="absolute inset-0 bg-grid mask-radial opacity-70" />
        <div className="container-page relative pt-16 text-center md:pt-24">
          <p className="eyebrow animate-fade-up">Pricing · LAND IT Mexico</p>
          <h1 className="mx-auto mt-5 max-w-3xl text-h1 font-semibold text-balance animate-fade-up [animation-delay:60ms]">
            Transparent pricing. <span className="text-slate-2">No surprises at the notary.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-slate animate-fade-up [animation-delay:120ms]">
            A fixed LAND IT. fee for coordination, with notarial, government and other third-party costs shown separately.
          </p>
        </div>
      </section>
      <Section className="pt-10 md:pt-12">
        <PricingEstimator catalog={catalog} />
      </Section>
      <CtaBand title="Not sure which package fits?" description="Tell us about your company and we’ll help you choose. No commitment." primary={{ label: "Contact us", href: "/contact" }} secondary={{ label: "Read the FAQ", href: "/faq" }} />
      <div className="h-3 md:h-5" />
    </>
  );
}
