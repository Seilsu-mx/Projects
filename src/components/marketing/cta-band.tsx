import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CtaBand({
  title = "Ready to land your business in Mexico?",
  description = "Create your account in minutes. A professional reviews your structure before anything is filed.",
  primary = { label: "Get started", href: "/sign-up" },
  secondary = { label: "Talk to us", href: "/contact" },
}: {
  title?: string;
  description?: string;
  primary?: { label: string; href: string };
  secondary?: { label: string; href: string };
}) {
  return (
    <section className="px-3 pb-3 md:px-5 md:pb-5">
      <div className="relative overflow-hidden rounded-[24px] bg-ink px-6 py-20 text-white md:rounded-[28px] md:py-28">
        <div aria-hidden className="absolute inset-0 bg-grid-dark mask-radial" />
        <div aria-hidden className="absolute -bottom-40 left-1/2 h-80 w-[640px] -translate-x-1/2 rounded-full bg-accent/20 blur-[120px]" />
        <div className="relative mx-auto max-w-3xl text-center">
          <h2 className="text-h1 font-semibold text-balance">
            {title.replace(/\?$/, "")}
            <span className="text-accent">?</span>
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-white/60">{description}</p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button asChild variant="accent" size="lg" className="group w-full sm:w-auto">
              <Link href={primary.href}>
                {primary.label}
                <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
              </Link>
            </Button>
            <Button asChild variant="inverse" size="lg" className="w-full sm:w-auto">
              <Link href={secondary.href}>{secondary.label}</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
