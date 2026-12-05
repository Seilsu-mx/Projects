"use client";

import * as React from "react";
import Link from "@/components/routing/link";
import { useMarketPathname } from "@/components/routing/market-context";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowRight, ArrowUpRight, Building2, ChevronDown, Landmark, Menu, ShieldCheck, X } from "lucide-react";
import { LogoLink } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { mainNav, productNav } from "@/config/site";
import { cn } from "@/lib/utils";

const productIcons = { "/business": Building2, "/banking": Landmark, "/compliance": ShieldCheck } as const;

export function SiteHeader() {
  const pathname = useMarketPathname();
  const [scrolled, setScrolled] = React.useState(false);
  const [productsOpen, setProductsOpen] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const closeTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  React.useEffect(() => {
    setProductsOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setProductsOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const open = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setProductsOpen(true);
  };
  const scheduleClose = () => {
    closeTimer.current = setTimeout(() => setProductsOpen(false), 120);
  };

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");
  const productActive = productNav.some((p) => isActive(p.href));

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full border-b transition-[background-color,border-color,backdrop-filter] duration-300",
        scrolled || productsOpen ? "border-line bg-white/80 backdrop-blur-xl backdrop-saturate-150" : "border-transparent bg-white/0",
      )}
    >
      <span aria-hidden className="scroll-progress pointer-events-none absolute inset-x-0 bottom-[-1px] h-[2px] bg-accent" />
      <div className="container-page flex h-16 items-center justify-between gap-6">
        <div className="flex items-center gap-10">
          <LogoLink />
          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            <div className="relative" onMouseEnter={open} onMouseLeave={scheduleClose}>
              <button
                type="button"
                aria-expanded={productsOpen}
                aria-controls="products-menu"
                onClick={() => setProductsOpen((v) => !v)}
                className={cn(
                  "inline-flex h-9 items-center gap-1 rounded-md px-3 text-[14px] text-ink-2 transition-colors hover:text-ink",
                  (productActive || productsOpen) && "text-ink",
                )}
              >
                Products
                <ChevronDown className={cn("size-3.5 text-slate transition-transform duration-200", productsOpen && "rotate-180")} />
              </button>
              <div
                id="products-menu"
                className={cn(
                  "absolute left-[-12px] top-full pt-2 transition-all duration-200",
                  productsOpen ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0",
                )}
              >
                <div className="grid w-[560px] grid-cols-[1fr_200px] overflow-hidden rounded-[var(--radius-lg)] border border-line bg-white shadow-float">
                  <ul className="p-2">
                    {productNav.map((item) => {
                      const Icon = productIcons[item.href as keyof typeof productIcons];
                      return (
                        <li key={item.href}>
                          <Link href={item.href} className="group flex items-start gap-3 rounded-[10px] p-3 transition-colors hover:bg-mist">
                            <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-line bg-white text-ink shadow-soft">
                              <Icon className="size-4" strokeWidth={1.75} />
                            </span>
                            <span>
                              <span className="flex items-center gap-1 text-sm font-medium">
                                {item.title}
                                <ArrowRight className="size-3.5 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
                              </span>
                              <span className="mt-0.5 block text-[13px] leading-snug text-slate">{item.description}</span>
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                  <div className="flex flex-col justify-between border-l border-line bg-mist-2 p-4">
                    <div>
                      <p className="eyebrow">Markets</p>
                      <Link href="/mexico" className="mt-3 flex items-center justify-between rounded-md text-sm font-medium hover:underline">
                        LAND IT Mexico <ArrowUpRight className="size-3.5" />
                      </Link>
                      <p className="mt-1 text-[13px] leading-snug text-slate">Our first market. More to follow.</p>
                    </div>
                    <Link href="/pricing" className="text-[13px] text-slate underline-offset-4 hover:text-ink hover:underline">
                      Compare packages →
                    </Link>
                  </div>
                </div>
              </div>
            </div>
            {mainNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "inline-flex h-9 items-center rounded-md px-3 text-[14px] text-ink-2 transition-colors hover:text-ink",
                  isActive(item.href) && "text-ink",
                )}
              >
                {item.title}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/sign-in" className="hidden h-9 items-center rounded-md px-3 text-[14px] text-ink-2 transition-colors hover:text-ink sm:inline-flex">
            Sign in
          </Link>
          <Button asChild size="sm" className="hidden h-9 px-3.5 sm:inline-flex">
            <Link href="/sign-up">Start your company</Link>
          </Button>

          <Dialog.Root open={mobileOpen} onOpenChange={setMobileOpen}>
            <Dialog.Trigger asChild>
              <button type="button" className="grid size-9 place-items-center rounded-md text-ink hover:bg-mist lg:hidden" aria-label="Open menu">
                <Menu className="size-5" />
              </button>
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/20 backdrop-blur-sm data-[state=open]:animate-[fade-up_.2s_ease-out]" />
              <Dialog.Content className="fixed inset-x-0 top-0 z-50 max-h-dvh overflow-y-auto rounded-b-[var(--radius-xl)] bg-white pb-6 shadow-float data-[state=open]:animate-[fade-up_.35s_cubic-bezier(0.16,1,0.3,1)]">
                <Dialog.Title className="sr-only">Menu</Dialog.Title>
                <div className="container-page flex h-16 items-center justify-between">
                  <LogoLink />
                  <Dialog.Close asChild>
                    <button type="button" className="grid size-9 place-items-center rounded-md hover:bg-mist" aria-label="Close menu">
                      <X className="size-5" />
                    </button>
                  </Dialog.Close>
                </div>
                <nav aria-label="Mobile" className="container-page">
                  <p className="eyebrow mt-2 mb-2">Products</p>
                  <ul className="menu-cascade divide-y divide-line-2 border-y border-line-2">
                    {productNav.map((item, i) => (
                      <li key={item.href} style={{ "--i": i } as React.CSSProperties}>
                        <Link href={item.href} className="flex items-center justify-between py-3.5">
                          <span>
                            <span className="block text-[15px] font-medium">{item.title}</span>
                            <span className="block text-[13px] text-slate">{item.description}</span>
                          </span>
                          <ArrowRight className="size-4 text-slate" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <ul className="menu-cascade mt-4 grid grid-cols-2 gap-1">
                    {[...mainNav, { title: "About", href: "/about" }, { title: "Contact", href: "/contact" }].map((item, i) => (
                      <li key={item.href} style={{ "--i": i + 3 } as React.CSSProperties}>
                        <Link href={item.href} className="block rounded-md py-2.5 text-[15px] font-medium">
                          {item.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <div className="menu-cascade mt-6 grid gap-2" style={{ "--i": 0 } as React.CSSProperties}>
                    <Button asChild size="lg">
                      <Link href="/sign-up">Start your company</Link>
                    </Button>
                    <Button asChild size="lg" variant="secondary">
                      <Link href="/sign-in">Sign in</Link>
                    </Button>
                  </div>
                </nav>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </div>
    </header>
  );
}
