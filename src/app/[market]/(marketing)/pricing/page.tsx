import type { Metadata } from "next";
import { CtaBand } from "@/components/marketing/cta-band";
import { PricingEstimator } from "@/components/marketing/pricing-estimator";
import { Section } from "@/components/marketing/section";
import { SplitWords, delay } from "@/components/motion/split-words";
import { getPricingCatalog } from "@/server/pricing";

export const metadata: Metadata = { title: "Pricing", description: "Transparent packages for incorporating in Mexico, with every third-party cost itemized before checkout." };

export default async function PricingPage() {
  const catalog = await getPricingCatalog("MX");
  return (
    <>
      <section className="relative overflow-hidden">
        <div aria-hidden className="absolute inset-0 bg-grid mask-radial opacity-70" />
        <div className="container-page relative pt-16 text-center md:pt-24">
          <p className="intro eyebrow">Pricing · LAND IT Mexico</p>
          <h1 className="intro-words mx-auto mt-5 max-w-3xl text-h1 font-semibold text-balance" style={delay(80)}>
            <SplitWords>
              Transparent pricing. <span className="text-slate-2">No surprises at the notary.</span>
            </SplitWords>
          </h1>
          <p className="intro mx-auto mt-6 max-w-xl text-lg leading-relaxed text-slate" style={delay(380)}>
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
