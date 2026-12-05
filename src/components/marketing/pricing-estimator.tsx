"use client";

import * as React from "react";
import Link from "@/components/routing/link";
import { ArrowRight, Check, Info, Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PricingCatalog } from "@/config/pricing";
import { cn, formatMoney } from "@/lib/utils";

type Currency = "MXN" | "USD";

export function PricingEstimator({ catalog }: { catalog: PricingCatalog }) {
  const [currency, setCurrency] = React.useState<Currency>("MXN");
  const [pkgCode, setPkgCode] = React.useState<string>(catalog.packages.find((p) => "featured" in p && p.featured)?.code ?? catalog.packages[0].code);
  const [foreignDocs, setForeignDocs] = React.useState(2);
  const pkg = catalog.packages.find((p) => p.code === pkgCode)!;
  const pkgIndex = catalog.packages.findIndex((p) => p.code === pkgCode);

  const fee = pkg.serviceFee[currency] ?? 0;
  const lines = catalog.thirdParty.map((t) => {
    const mult = t.per === "document" ? foreignDocs : 1;
    return { ...t, lowV: (t.low[currency] ?? 0) * mult, highV: (t.high[currency] ?? 0) * mult, mult };
  });
  const low = fee + lines.reduce((a, l) => a + l.lowV, 0);
  const high = fee + lines.reduce((a, l) => a + l.highV, 0);

  return (
    <>
      <div className="flex flex-col items-center gap-4">
        <div role="radiogroup" aria-label="Currency" className="relative inline-grid grid-cols-2 rounded-full border border-line bg-mist p-1">
          <span
            aria-hidden
            className="seg-indicator absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-white shadow-soft"
            style={{ transform: `translateX(${currency === "MXN" ? 0 : 100}%)` }}
          />
          {(["MXN", "USD"] as Currency[]).map((c) => (
            <button
              key={c}
              role="radio"
              aria-checked={currency === c}
              onClick={() => setCurrency(c)}
              className={cn("relative h-8 rounded-full px-4 text-[13px] font-medium transition-colors duration-300", currency === c ? "text-ink" : "text-slate hover:text-ink")}
            >
              {c}
            </button>
          ))}
        </div>
        {catalog.isSample && (
          <p className="inline-flex items-center gap-1.5 text-[12.5px] text-slate">
            <Info className="size-3.5" /> Sample pricing for development. Final prices are configured by the LAND IT. team.
          </p>
        )}
      </div>

      <div data-reveal="stagger" className="mt-12 grid gap-4 lg:grid-cols-3">
        {catalog.packages.map((p) => {
          const featured = "featured" in p && p.featured;
          return (
            <div
              key={p.code}
              className={cn(
                "relative flex flex-col rounded-[var(--radius-xl)] border p-7 transition-[translate,box-shadow] duration-500 ease-[var(--ease-spring)] hover:-translate-y-1 md:p-8",
                featured ? "border-ink bg-ink text-white shadow-float" : "border-line bg-white shadow-soft hover:shadow-card",
              )}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-[18px] font-semibold tracking-[-0.02em]">{p.name}</h3>
                {featured && <span className="rounded-full bg-accent px-2.5 py-0.5 text-[11.5px] font-medium text-ink">Most complete start</span>}
              </div>
              <p className={cn("mt-2 min-h-[44px] text-[14px] leading-relaxed", featured ? "text-white/60" : "text-slate")}>{p.summary}</p>
              <div className="mt-7 flex items-baseline gap-2">
                <span className="text-[40px] font-semibold tracking-[-0.04em] tabular-nums">
                  <span key={currency} className="value-in">{formatMoney(p.serviceFee[currency] ?? 0, currency)}</span>
                  {"footnote" in p && p.footnote && <sup className="ml-0.5 text-[20px] font-medium text-slate">*</sup>}
                </span>
                <span className={cn("text-[13px]", featured ? "text-white/50" : "text-slate")}>{currency} · service fee</span>
              </div>
              <p className={cn("mt-1 text-[12.5px]", featured ? "text-white/45" : "text-slate")}>Plus third-party fees, billed at cost.</p>
              {"footnote" in p && p.footnote && (
                <p className="mt-3 rounded-md border border-line-2 bg-mist-2 px-3 py-2 text-[12px] leading-snug text-ink-2">* {p.footnote}</p>
              )}
              <Button asChild variant={featured ? "accent" : "secondary"} className="mt-7 w-full">
                <Link href={`/sign-up?package=${p.code.toLowerCase()}`}>Choose {p.name}</Link>
              </Button>
              <ul className={cn("mt-8 space-y-3 border-t pt-7", featured ? "border-white/10" : "border-line-2")}>
                {p.includes.map((i) => (
                  <li key={i} className="flex gap-2.5 text-[14px] leading-snug">
                    <Check className={cn("mt-0.5 size-4 shrink-0", featured ? "text-accent" : "text-ink")} strokeWidth={2.25} />
                    <span className={featured ? "text-white/85" : ""}>{i}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      {/* Estimator */}
      <div className="mt-24 grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-16" id="estimate">
        <div>
          <p className="eyebrow mb-4">Total cost estimate</p>
          <h2 className="text-h2 font-semibold text-balance">See the full picture before checkout.</h2>
          <p className="mt-5 text-[17px] leading-relaxed text-slate">
            Our fee is fixed. Notarial, government, translation and apostille costs are charged by third parties and passed through at cost. Ranges narrow once a professional reviews your case.
          </p>
          <div className="mt-10 space-y-6">
            <div>
              <p className="mb-2 text-[13px] font-medium">Package</p>
              <div className="relative grid grid-cols-3 gap-2">
                <span
                  aria-hidden
                  className="seg-indicator absolute inset-y-0 left-0 w-[calc((100%-1rem)/3)] rounded-[9px] bg-ink shadow-soft"
                  style={{ transform: `translateX(calc(${pkgIndex} * (100% + 0.5rem)))` }}
                />
                {catalog.packages.map((p) => (
                  <button
                    key={p.code}
                    onClick={() => setPkgCode(p.code)}
                    aria-pressed={pkgCode === p.code}
                    className={cn(
                      "relative h-10 rounded-[9px] border text-[13.5px] font-medium transition-[color,border-color,scale] duration-300 active:scale-[0.97]",
                      pkgCode === p.code ? "border-transparent text-white" : "border-line bg-white hover:border-[#cfd3d8]",
                    )}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 text-[13px] font-medium">Foreign documents needing apostille & translation</p>
              <div className="flex items-center gap-3">
                <button onClick={() => setForeignDocs((v) => Math.max(0, v - 1))} aria-label="Fewer documents" className="grid size-10 place-items-center rounded-[9px] border border-line transition-[background-color,scale] duration-200 hover:bg-mist active:scale-90">
                  <Minus className="size-4" />
                </button>
                <span className="w-10 text-center font-mono text-lg tabular-nums" aria-live="polite"><span key={foreignDocs} className="value-in">{foreignDocs}</span></span>
                <button onClick={() => setForeignDocs((v) => Math.min(20, v + 1))} aria-label="More documents" className="grid size-10 place-items-center rounded-[9px] border border-line transition-[background-color,scale] duration-200 hover:bg-mist active:scale-90">
                  <Plus className="size-4" />
                </button>
                <span className="text-[13px] text-slate">e.g. passports, powers of attorney, corporate documents</span>
              </div>
            </div>
          </div>
        </div>

        <div data-reveal="up" className="rounded-[var(--radius-xl)] border border-line bg-white shadow-card">
          <div className="flex items-center justify-between border-b border-line-2 px-6 py-4">
            <span className="text-[14px] font-semibold">Estimated total · <span key={pkg.code} className="value-in">{pkg.name}</span></span>
            <span className="font-mono text-[11px] uppercase tracking-wider text-slate">{currency}</span>
          </div>
          <ul className="divide-y divide-line-2 px-6">
            <li className="flex items-start justify-between gap-6 py-4">
              <div>
                <p className="text-[14px] font-medium">LAND IT. service fee</p>
                <p className="text-[12.5px] text-slate">Fixed for your package</p>
              </div>
              <span key={`${pkg.code}-${currency}`} className="value-in font-mono text-[14px] tabular-nums">{formatMoney(fee, currency)}</span>
            </li>
            {lines.map((l) => (
              <li key={l.kind} className="flex items-start justify-between gap-6 py-4">
                <div>
                  <p className="text-[14px] font-medium">
                    {l.label}
                    {l.per === "document" && <span className="ml-1.5 font-normal text-slate">× {l.mult}</span>}
                  </p>
                  <p className="text-[12.5px] leading-snug text-slate">{l.description}</p>
                </div>
                <span key={`${l.lowV}-${l.highV}-${currency}`} className="value-in shrink-0 text-right font-mono text-[13px] tabular-nums text-ink-2">
                  {l.highV === 0 ? "—" : `${formatMoney(l.lowV, currency)} – ${formatMoney(l.highV, currency)}`}
                </span>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-end justify-between gap-4 rounded-b-[var(--radius-xl)] border-t border-line bg-mist-2 px-6 py-5">
            <div>
              <p className="text-[12.5px] text-slate">Estimated range</p>
              <p key={`${low}-${high}-${currency}`} className="value-in text-[26px] font-semibold tracking-[-0.03em] tabular-nums">
                {formatMoney(low, currency)} – {formatMoney(high, currency)}
              </p>
            </div>
            <Button asChild className="group">
              <Link href={`/sign-up?package=${pkg.code.toLowerCase()}`}>
                Get started <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
