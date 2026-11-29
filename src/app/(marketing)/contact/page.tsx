import type { Metadata } from "next";
import { Mail, MapPin, MessageSquare } from "lucide-react";
import { ContactForm } from "@/components/marketing/contact-form";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = { title: "Contact", description: "Talk to LAND IT. about establishing your company in Mexico." };

export default function ContactPage() {
  return (
    <section className="relative overflow-hidden">
      <div aria-hidden className="absolute inset-0 bg-grid mask-radial opacity-70" />
      <div className="container-page relative grid gap-14 py-16 md:py-24 lg:grid-cols-[1fr_1.15fr] lg:gap-20">
        <div>
          <p className="eyebrow">Contact</p>
          <h1 className="mt-5 text-h1 font-semibold text-balance">Let’s talk about <span className="text-slate-2">your landing.</span></h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-slate">Questions about structures, timelines or pricing? Send us a note and a member of our team will follow up.</p>
          <ul className="mt-12 space-y-6">
            {[
              { Icon: Mail, t: "Email", b: siteConfig.contact.email },
              { Icon: MapPin, t: "Market", b: siteConfig.contact.location },
              { Icon: MessageSquare, t: "Existing customers", b: "Use Support inside your dashboard for case-specific questions." },
            ].map(({ Icon, t, b }) => (
              <li key={t} className="flex gap-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-line bg-white shadow-soft"><Icon className="size-4" strokeWidth={1.75} /></span>
                <div><p className="text-[14px] font-medium">{t}</p><p className="text-[14px] text-slate">{b}</p></div>
              </li>
            ))}
          </ul>
        </div>
        <ContactForm />
      </div>
    </section>
  );
}
