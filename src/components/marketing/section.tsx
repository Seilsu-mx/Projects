import { SplitWords, delay } from "@/components/motion/split-words";
import { cn } from "@/lib/utils";

export function Section({ className, children, id, tone = "light" }: { className?: string; children: React.ReactNode; id?: string; tone?: "light" | "mist" | "dark" }) {
  return (
    <section
      id={id}
      className={cn(
        "relative py-20 md:py-28",
        tone === "mist" && "bg-mist-2 border-y border-line-2",
        tone === "dark" && "bg-ink text-white",
        className,
      )}
    >
      <div className="container-page">{children}</div>
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  className,
  tone = "light",
}: {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  align?: "left" | "center";
  className?: string;
  tone?: "light" | "dark";
}) {
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      {eyebrow && <p data-reveal="fade" className={cn("eyebrow mb-4", tone === "dark" && "text-white/50")}>{eyebrow}</p>}
      <h2 data-reveal="words" className="text-h2 font-semibold text-balance">
        <SplitWords>{title}</SplitWords>
      </h2>
      {description && (
        <p data-reveal="up" style={delay(180)} className={cn("mt-5 text-[17px] leading-relaxed text-pretty", tone === "dark" ? "text-white/60" : "text-slate")}>{description}</p>
      )}
    </div>
  );
}

export function PageHero({
  eyebrow,
  title,
  description,
  children,
  className,
}: {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("relative overflow-hidden border-b border-line-2", className)}>
      <div aria-hidden className="absolute inset-0 bg-grid mask-radial opacity-70" />
      <div className="container-page relative pt-16 pb-16 md:pt-24 md:pb-20">
        {eyebrow && <div className="intro mb-6">{eyebrow}</div>}
        <h1 className="intro-words max-w-4xl text-h1 font-semibold text-balance" style={delay(80)}>
          <SplitWords>{title}</SplitWords>
        </h1>
        {description && (
          <p className="intro mt-6 max-w-2xl text-lg leading-relaxed text-slate text-pretty" style={delay(380)}>{description}</p>
        )}
        {children && <div className="intro mt-9" style={delay(500)}>{children}</div>}
      </div>
    </section>
  );
}

export function Pill({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 rounded-full border border-line bg-white/80 py-1 pr-3 pl-1.5 text-[13px] text-ink-2 shadow-soft backdrop-blur", className)}>
      {children}
    </span>
  );
}

export function LiveDot() {
  return <span className="size-2 rounded-full bg-accent ring-1 ring-[#9bd650] animate-pulse-dot" aria-hidden />;
}
