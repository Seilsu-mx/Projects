import Link from "@/components/routing/link";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  Check,
  CircleDollarSign,
  Compass,
  FileSignature,
  Globe2,
  Landmark,
  LifeBuoy,
  Minus,
  Network,
  Rocket,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { HeroDashboard } from "@/components/marketing/hero-dashboard";
import { CtaBand } from "@/components/marketing/cta-band";
import { LiveDot, Pill, Section, SectionHeading } from "@/components/marketing/section";
import { ActorTag, ModeTag, actorMeta } from "@/components/workflow/labels";
import { SplitWords, delay } from "@/components/motion/split-words";
import { defaultMarket } from "@/config/markets";
import type { StepActor } from "@/config/markets/types";

const trust = [
  { Icon: Globe2, title: "Remote-first", body: "Most of the process happens online. When a step needs you in person, we tell you before you start." },
  { Icon: Network, title: "Local professional network", body: "Legal acts are performed by independent, authorized professionals in Mexico — coordinated in one place." },
  { Icon: CircleDollarSign, title: "Transparent pricing", body: "Our fee, notarial fees and government fees are shown separately, before checkout." },
  { Icon: Compass, title: "Guided incorporation", body: "A clear path from structure to activation, with every stage, owner and next action visible." },
  { Icon: LifeBuoy, title: "Ongoing support", body: "Tax registration, accounting and corporate upkeep after your company exists." },
];

const steps = [
  { n: "01", Icon: Building2, title: "Choose", body: "Select your company structure and services. A professional validates the final structure." },
  { n: "02", Icon: UserCheck, title: "Verify", body: "Complete identity verification and upload documentation from anywhere." },
  { n: "03", Icon: FileSignature, title: "Incorporate", body: "Our local professional network coordinates the incorporation process." },
  { n: "04", Icon: Rocket, title: "Activate", body: "Complete the necessary registrations and prepare your company for operation." },
];

const comparison = [
  { label: "One place to track every stage", diy: false, landit: true },
  { label: "Itemized costs before you commit", diy: false, landit: true },
  { label: "Documents collected once, reused across providers", diy: false, landit: true },
  { label: "In-person requirements flagged upfront", diy: false, landit: true },
  { label: "Professional review of your structure", diy: true, landit: true },
  { label: "Ongoing compliance after incorporation", diy: false, landit: true },
];

export default function HomePage() {
  const workflowPreview = defaultMarket.workflow.filter((s) => s.order >= 2 && s.order <= 11);

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div aria-hidden className="absolute inset-0 bg-grid mask-radial" />
        <div className="container-page relative pt-14 md:pt-24">
          <div className="intro">
            <Pill>
              <LiveDot />
              <span>
                <span className="font-medium text-ink">LAND IT Mexico</span>
                <span className="text-slate"> · Our first market</span>
              </span>
            </Pill>
          </div>
          <h1 className="intro-words mt-7 max-w-[19ch] text-display font-semibold text-balance" style={delay(120)}>
            <SplitWords>
              Your business in Mexico.<br className="hidden md:block" /> <span className="text-slate-2">From anywhere in the world.</span>
            </SplitWords>
          </h1>
          <div className="mt-8 flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
            <p className="max-w-xl text-lg leading-relaxed text-slate text-pretty intro md:text-xl" style={delay(520)}>
              Launch your Mexican company remotely with one platform for incorporation, banking assistance, and ongoing compliance.
            </p>
            <div className="intro flex flex-col gap-3 sm:flex-row" style={delay(640)}>
              <Button asChild size="lg" className="group">
                <Link href="/sign-up">
                  Start your company
                  <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="secondary">
                <Link href="/how-it-works">Explore how it works</Link>
              </Button>
            </div>
          </div>
          <div className="intro-rise mt-16 md:mt-20" style={delay(760)}>
            <div className="hero-push">
              <HeroDashboard />
            </div>
          </div>
          <p className="mt-12 text-center font-mono text-[11px] uppercase tracking-wider text-slate-2">Product preview · Sample data</p>
        </div>
      </section>

      {/* TRUST */}
      <Section className="pt-16 md:pt-20">
        <div data-reveal="stagger" className="grid gap-px overflow-hidden rounded-[var(--radius-xl)] border border-line bg-line sm:grid-cols-2 lg:grid-cols-5">
          {trust.map(({ Icon, title, body }) => (
            <div key={title} data-spotlight className="group bg-white p-6">
              <Icon className="size-5 text-ink transition-transform duration-500 ease-[var(--ease-spring)] group-hover:-translate-y-0.5 group-hover:scale-110" strokeWidth={1.6} />
              <h3 className="mt-6 text-[15px] font-semibold tracking-[-0.01em]">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate">{body}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* HOW IT WORKS */}
      <Section tone="mist" id="how-it-works">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading eyebrow="How it works" title="Four steps from idea to operating company." description="The complexity stays behind the scenes. You always know what’s happening, who’s doing it, and what comes next." />
          <Button asChild variant="secondary" className="self-start md:self-auto">
            <Link href="/how-it-works">
              See the full process <ArrowRight />
            </Link>
          </Button>
        </div>
        <div className="relative mt-14">
        <div aria-hidden data-reveal="draw" className="absolute top-[46px] right-[12%] left-[12%] hidden h-px bg-[repeating-linear-gradient(90deg,#d4d7dc_0_6px,transparent_6px_12px)] md:block" />
        <ol data-reveal="stagger" style={delay(150)} className="relative grid gap-4 md:grid-cols-4">
          {steps.map(({ n, Icon, title, body }, i) => (
            <li key={n} className="group relative rounded-[var(--radius-lg)] border border-line bg-white p-6 shadow-soft transition-[box-shadow,translate] duration-300 hover:-translate-y-0.5 hover:shadow-card">
              <div className="flex items-center justify-between">
                <span className={`grid size-11 place-items-center rounded-xl transition-transform duration-500 ease-[var(--ease-spring)] group-hover:rotate-[-6deg] group-hover:scale-105 ${i === 3 ? "bg-ink text-accent" : "border border-line bg-white text-ink"}`}>
                  <Icon className="size-5" strokeWidth={1.6} />
                </span>
                <span className="font-mono text-xs text-slate-2">{n}</span>
              </div>
              <h3 className="mt-8 text-h3 font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate">{body}</p>
            </li>
          ))}
        </ol>
        </div>
      </Section>

      {/* PRODUCTS */}
      <Section id="products">
        <SectionHeading eyebrow="Products" title="One platform. Every part of landing." description="Start with incorporation, then add banking assistance and compliance as your company grows." />
        <div data-reveal="stagger" className="mt-14 grid gap-4 lg:grid-cols-3">
          <ProductCard
            href="/business"
            Icon={Building2}
            name="LAND IT Business"
            body="Company incorporation, corporate structuring, shareholder management and a vault for every corporate document."
            points={["S.A. de C.V., S.A.P.I., S. de R.L., S.A.S.", "Shareholders & ownership", "Corporate records"]}
            className="lg:col-span-2"
            visual={<StructureVisual />}
          />
          <ProductCard
            href="/banking"
            Icon={Landmark}
            name="LAND IT Banking"
            body="Prepare a complete business bank account application. Approval is always the bank’s decision."
            points={["Application preparation", "KYC document readiness"]}
            dark
            visual={<BankingVisual />}
          />
          <ProductCard
            href="/compliance"
            Icon={ShieldCheck}
            name="LAND IT Compliance"
            body="Tax registration, accounting and corporate maintenance through vetted local professionals."
            points={["RFC & SAT registration", "Accounting & filings", "Corporate upkeep"]}
            className="lg:col-span-3"
            horizontal
            visual={<ComplianceVisual />}
          />
        </div>
      </Section>

      {/* TRANSPARENCY */}
      <Section tone="dark" className="overflow-hidden">
        <div aria-hidden className="absolute inset-0 bg-grid-dark mask-fade-b opacity-60" />
        <div className="relative grid gap-14 lg:grid-cols-[1fr_1.25fr] lg:gap-20">
          <div>
            <SectionHeading
              tone="dark"
              eyebrow="Radical clarity"
              title="Know who does what. Before you start."
              description="Incorporation involves you, our platform, licensed professionals and government authorities. Every stage is labeled — including the ones that may require you in person."
            />
            <ul data-reveal="stagger" style={delay(200)} className="mt-10 grid gap-3 sm:grid-cols-2">
              {(Object.keys(actorMeta) as StepActor[]).map((a) => (
                <li key={a} data-spotlight="dark" className="rounded-xl border border-white/10 bg-white/[0.03] p-4 transition-colors duration-300 hover:border-white/20">
                  <ActorTag actor={a} className={a === "customer" ? "" : a === "platform" ? "border-white/20 bg-white text-ink" : ""} />
                  <p className="mt-2.5 text-[13px] leading-snug text-white/55">{actorMeta[a].description}</p>
                </li>
              ))}
            </ul>
          </div>
          <div data-reveal="scale" className="rounded-[var(--radius-xl)] border border-white/10 bg-white p-2 text-ink shadow-float">
            <ol data-reveal="stagger" style={delay(250)} className="divide-y divide-line-2">
              {workflowPreview.map((s) => (
                <li key={s.key} className="flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-lg px-4 py-3 transition-colors hover:bg-mist-2">
                  <span className="w-6 font-mono text-[11px] text-slate-2">{String(s.order).padStart(2, "0")}</span>
                  <span className="min-w-0 flex-1 text-[14px] font-medium">{s.title}</span>
                  <span className="flex items-center gap-1.5">
                    <ModeTag mode={s.mode} />
                    <ActorTag actor={s.actor} />
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Section>

      {/* WHY */}
      <Section>
        <div className="grid gap-14 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
          <SectionHeading
            eyebrow="Why LAND IT."
            title="Stop managing five providers in three languages."
            description="Founders entering Mexico usually coordinate a lawyer, a notary, an accountant, a translator and a bank on their own. LAND IT. brings them into one guided workflow — with professionals still doing the professional work."
          />
          <div data-reveal="up" className="overflow-hidden rounded-[var(--radius-xl)] border border-line">
            <div className="grid grid-cols-[1fr_88px_88px] items-center border-b border-line bg-mist-2 px-5 py-3 text-[12px] font-medium text-slate sm:grid-cols-[1fr_120px_120px]">
              <span>Capability</span>
              <span className="text-center">On your own</span>
              <span className="text-center text-ink">LAND IT.</span>
            </div>
            <ul data-reveal="pops" style={delay(300)} className="divide-y divide-line-2">
              {comparison.map((row) => (
                <li key={row.label} className="grid grid-cols-[1fr_88px_88px] items-center px-5 py-4 text-[14px] sm:grid-cols-[1fr_120px_120px]">
                  <span className="pr-4">{row.label}</span>
                  <span className="flex justify-center">
                    {row.diy ? <Check className="size-4 text-slate" /> : <Minus className="size-4 text-[#cbd0d6]" />}
                  </span>
                  <span className="flex justify-center">
                    <span data-pop className="grid size-6 place-items-center rounded-full bg-ink text-accent">
                      <Check className="size-3.5" strokeWidth={2.5} />
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div data-reveal="stagger" className="mt-16 grid gap-6 border-t border-line pt-10 md:grid-cols-3">
          {[
            { Icon: BadgeCheck, title: "Professionals sign. We coordinate.", body: "LAND IT. is not a notary, bank or authority. Legal acts are always performed by authorized professionals." },
            { Icon: ShieldCheck, title: "Your data, protected", body: "Documents are stored privately and shared only through signed, time-limited links with authorized staff." },
            { Icon: Globe2, title: "Built global from day one", body: "Mexico is our first market. The platform is designed to support new countries as they launch." },
          ].map(({ Icon, title, body }) => (
            <div key={title} className="flex gap-4">
              <Icon className="mt-0.5 size-5 shrink-0" strokeWidth={1.6} />
              <div>
                <h3 className="text-[15px] font-semibold tracking-[-0.01em]">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate">{body}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <CtaBand />
      <div className="h-3 md:h-5" />
    </>
  );
}

function ProductCard({
  href,
  Icon,
  name,
  body,
  points,
  className = "",
  dark,
  horizontal,
  visual,
}: {
  href: string;
  Icon: typeof Building2;
  name: string;
  body: string;
  points: string[];
  className?: string;
  dark?: boolean;
  horizontal?: boolean;
  visual?: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      data-spotlight={dark ? "dark" : ""}
      className={`group relative flex flex-col overflow-hidden rounded-[var(--radius-xl)] border p-7 transition-[translate,box-shadow,scale] duration-500 ease-[var(--ease-spring)] hover:-translate-y-1 hover:shadow-card active:scale-[0.99] md:p-8 ${dark ? "border-ink bg-ink text-white" : "border-line bg-white"} ${horizontal ? "lg:flex-row lg:items-center lg:gap-12" : ""} ${className}`}
    >
      <div className={horizontal ? "lg:w-[42%]" : ""}>
        <span className={`grid size-10 place-items-center rounded-xl ${dark ? "bg-white/10 text-accent" : "border border-line text-ink shadow-soft"}`}>
          <Icon className="size-[18px]" strokeWidth={1.6} />
        </span>
        <h3 className="mt-6 text-[22px] font-semibold tracking-[-0.025em]">{name}</h3>
        <p className={`mt-3 max-w-md text-[15px] leading-relaxed ${dark ? "text-white/60" : "text-slate"}`}>{body}</p>
        <ul className="mt-6 flex flex-wrap gap-2">
          {points.map((p) => (
            <li key={p} className={`rounded-full border px-2.5 py-1 text-[12px] ${dark ? "border-white/15 text-white/75" : "border-line text-ink-2"}`}>
              {p}
            </li>
          ))}
        </ul>
        <span className={`mt-8 inline-flex items-center gap-1.5 text-sm font-medium ${dark ? "text-accent" : ""}`}>
          Learn more <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
      {visual && <div className={horizontal ? "mt-8 flex-1 lg:mt-0" : "mt-8 flex-1"}>{visual}</div>}
    </Link>
  );
}

function StructureVisual() {
  const holders = [
    { name: "A. Ruiz", pct: 60, country: "ES" },
    { name: "M. Chen", pct: 40, country: "US" },
  ];
  return (
    <div className="rounded-xl border border-line-2 bg-mist-2 p-4">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[10.5px] uppercase tracking-wider text-slate-2">Company builder · Sample</span>
        <span className="rounded-full border border-line bg-white px-2 py-0.5 text-[11px] font-medium">S.A.P.I. de C.V.</span>
      </div>
      <div data-reveal="grow" style={delay(300)} className="mt-4 flex h-2.5 overflow-hidden rounded-full">
        <span className="bg-ink" style={{ width: "60%" }} />
        <span className="bg-accent" style={{ width: "40%" }} />
      </div>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
        {holders.map((h, i) => (
          <li key={h.name} className="flex items-center gap-3 rounded-lg border border-line bg-white px-3 py-2.5">
            <span className={`size-2.5 rounded-full ${i === 0 ? "bg-ink" : "bg-accent ring-1 ring-[#9bd650]"}`} />
            <span className="flex-1 text-[13px] font-medium">{h.name}</span>
            <span className="font-mono text-[11px] text-slate">{h.country}</span>
            <span className="font-mono text-[12px] font-medium">{h.pct}%</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[11.5px] text-slate">Final structure validated by an authorized professional.</p>
    </div>
  );
}

function ComplianceVisual() {
  const items = [
    { label: "RFC registration", state: "Done", tone: "text-green-700 bg-green-50 border-green-200" },
    { label: "Monthly tax filing", state: "Scheduled", tone: "text-ink-2 bg-white border-line" },
    { label: "Annual corporate resolutions", state: "Upcoming", tone: "text-slate bg-mist border-transparent" },
  ];
  return (
    <ul className="grid gap-2 sm:grid-cols-3">
      {items.map((it) => (
        <li key={it.label} className="rounded-xl border border-line-2 bg-mist-2 p-4">
          <span className={`inline-block rounded-full border px-2 py-0.5 text-[11px] font-medium ${it.tone}`}>{it.state}</span>
          <p className="mt-6 text-[13.5px] font-medium">{it.label}</p>
          <p className="mt-0.5 text-[12px] text-slate">Sample reminder</p>
        </li>
      ))}
    </ul>
  );
}

function BankingVisual() {
  const items = [
    { label: "Incorporation deed", done: true },
    { label: "RFC certificate", done: true },
    { label: "Beneficial owner KYC", done: true },
    { label: "Proof of fiscal address", done: false },
  ];
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[10.5px] uppercase tracking-wider text-white/40">Application readiness</span>
        <span className="font-mono text-[12px] text-accent">3/4</span>
      </div>
      <ul data-reveal="stagger" style={delay(250)} className="mt-3 space-y-2">
        {items.map((it) => (
          <li key={it.label} className="flex items-center gap-2.5 text-[13px]">
            <span className={it.done ? "grid size-4 place-items-center rounded-full bg-accent text-ink" : "size-4 rounded-full border border-dashed border-white/30"}>
              {it.done && <Check className="size-2.5" strokeWidth={3} />}
            </span>
            <span className={it.done ? "text-white/85" : "text-white/45"}>{it.label}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[11.5px] text-white/40">Sample · Final approval rests with the bank.</p>
    </div>
  );
}
