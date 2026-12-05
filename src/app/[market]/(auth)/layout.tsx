import Link from "@/components/routing/link";
import { Check } from "lucide-react";
import { LogoLink, Wordmark } from "@/components/brand/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_minmax(480px,44%)]">
      <div className="flex flex-col">
        <header className="flex h-16 items-center justify-between px-5 md:px-10">
          <LogoLink />
          <Link href="/" className="text-[13px] text-slate transition-colors hover:text-ink">Back to site</Link>
        </header>
        <main className="flex flex-1 items-center justify-center px-5 py-10 md:px-10">
          <div className="intro w-full max-w-[400px]">{children}</div>
        </main>
        <footer className="px-5 pb-6 text-[12px] text-slate md:px-10">
          <Link href="/legal/terms" className="hover:text-ink">Terms</Link>
          <span className="mx-2">·</span>
          <Link href="/legal/privacy" className="hover:text-ink">Privacy</Link>
        </footer>
      </div>
      <aside className="relative hidden overflow-hidden bg-ink p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div aria-hidden className="absolute inset-0 bg-grid-dark mask-radial" />
        <div aria-hidden className="absolute -right-24 -bottom-24 h-96 w-96 rounded-full bg-accent/20 blur-[120px]" />
        <Wordmark tone="white" className="relative text-[26px]" />
        <div className="relative">
          <p className="max-w-md text-[34px] font-semibold leading-[1.1] tracking-[-0.035em]">
            Don’t just enter a market. <span className="text-white/45">Land your business.</span>
          </p>
          <ul className="mt-10 space-y-3.5">
            {["Save your progress and continue anytime", "Every stage, owner and next action in one view", "Documents stored privately, shared only with your case team"].map((t) => (
              <li key={t} className="flex items-center gap-3 text-[14.5px] text-white/75">
                <span className="grid size-5 place-items-center rounded-full bg-accent text-ink"><Check className="size-3" strokeWidth={3} /></span>
                {t}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative font-mono text-[11px] uppercase tracking-wider text-white/35">LAND IT Mexico</p>
      </aside>
    </div>
  );
}
