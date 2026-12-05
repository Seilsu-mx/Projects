import Link from "@/components/routing/link";
import { Wordmark } from "@/components/brand/logo";
import { InstagramIcon, LinkedInIcon, XIcon } from "@/components/brand/social-icons";
import { footerNav, siteConfig } from "@/config/site";
import { plannedMarkets } from "@/config/markets";

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-ink text-white">
      <div className="container-page pt-20 pb-10">
        <div className="grid gap-14 lg:grid-cols-[1.2fr_2fr]">
          <div className="max-w-sm">
            <Wordmark tone="white" className="text-[28px]" />
            <p className="mt-5 text-[15px] leading-relaxed text-white/60">{siteConfig.tagline}</p>
            <div className="mt-8 space-y-1.5 text-sm text-white/60">
              <a href={`mailto:${siteConfig.contact.email}`} className="block text-white/80 transition-colors hover:text-white">
                {siteConfig.contact.email}
              </a>
              <p>{siteConfig.contact.location}</p>
            </div>
            <div className="mt-6 flex items-center gap-2">
              {[
                { href: siteConfig.social.linkedin, label: "LinkedIn", Icon: LinkedInIcon },
                { href: siteConfig.social.x, label: "X", Icon: XIcon },
                { href: siteConfig.social.instagram, label: "Instagram", Icon: InstagramIcon },
              ].map(({ href, label, Icon }) => (
                <a key={label} href={href} aria-label={label} className="grid size-9 place-items-center rounded-md border border-white/10 text-white/70 transition-colors hover:border-white/25 hover:text-white">
                  <Icon className="size-4" />
                </a>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-4">
            {footerNav.map((group) => (
              <div key={group.title}>
                <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-white/40">{group.title}</p>
                <ul className="mt-4 space-y-3">
                  {group.items.map((item) => (
                    <li key={item.href}>
                      <Link href={item.href} className="text-sm text-white/75 transition-colors hover:text-white">
                        {item.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-16 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-white/10 pt-6 text-[13px]">
          <span className="inline-flex items-center gap-2 text-white">
            <span className="size-1.5 rounded-full bg-accent animate-pulse-dot" />
            LAND IT Mexico
          </span>
          {plannedMarkets.map((m) => (
            <span key={m.code} className="text-white/35">
              {m.brand} <span className="text-white/25">· Planned</span>
            </span>
          ))}
        </div>

        <div className="mt-6 flex flex-col gap-4 text-[12.5px] leading-relaxed text-white/40 md:flex-row md:items-end md:justify-between">
          <p className="max-w-3xl">{siteConfig.legalDisclaimer}</p>
          <p className="shrink-0">© {new Date().getFullYear()} LAND IT.</p>
        </div>
      </div>
      <div aria-hidden className="pointer-events-none flex h-[clamp(3.5rem,15vw,13rem)] select-none items-start justify-center overflow-hidden">
        <Wordmark tone="white" className="text-[clamp(4rem,20vw,17rem)] opacity-[0.06]" period="mono" />
      </div>
    </footer>
  );
}
