import Link from "@/components/routing/link";
import { cn } from "@/lib/utils";

/**
 * LAND IT. wordmark. The square period ("the landing marker") is the brand's
 * signature element. Rules (docs/BRAND.md):
 *  - On light surfaces the period is ink; on dark surfaces it is Electric Green.
 *  - Monochrome usage keeps the period the same color as the letters.
 */
type LogoProps = {
  tone?: "ink" | "white";
  period?: "auto" | "accent" | "mono";
  className?: string;
};

export function Wordmark({ tone = "ink", period = "auto", className }: LogoProps) {
  const periodColor =
    period === "mono" ? "bg-current" : period === "accent" || tone === "white" ? "bg-accent" : "bg-current";
  return (
    <span
      className={cn(
        "inline-flex items-baseline font-semibold leading-none tracking-[-0.055em] select-none",
        tone === "white" ? "text-white" : "text-ink",
        className,
      )}
      aria-label="LAND IT."
    >
      <span aria-hidden>LAND IT</span>
      <span aria-hidden className={cn("ml-[0.07em] inline-block size-[0.2em] rounded-[0.02em]", periodColor)} />
    </span>
  );
}

export function LogoMark({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("size-8", className)} role="img" aria-label="LAND IT.">
      <rect width="32" height="32" rx="8" fill={inverted ? "#FFFFFF" : "#111111"} />
      <rect x="9" y="8" width="4.25" height="16" rx="0.5" fill={inverted ? "#111111" : "#FFFFFF"} />
      <rect x="9" y="19.75" width="10" height="4.25" rx="0.5" fill={inverted ? "#111111" : "#FFFFFF"} />
      <rect x="20.75" y="19.75" width="4.25" height="4.25" rx="0.5" fill="#B7F36B" />
    </svg>
  );
}

export function LogoLink({ tone = "ink", className }: { tone?: "ink" | "white"; className?: string }) {
  return (
    <Link href="/" className={cn("inline-flex items-center rounded-sm", className)} aria-label="LAND IT. home">
      <Wordmark tone={tone} className="text-[21px]" />
    </Link>
  );
}
