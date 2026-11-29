import { cn } from "@/lib/utils";

export function Kpi({ label, value, hint, accent }: { label: string; value: string; hint?: string; accent?: boolean }) {
  return (
    <div className={cn("rounded-[var(--radius-lg)] border p-5", accent ? "border-ink bg-ink text-white" : "border-line bg-white shadow-soft")}>
      <p className={cn("text-[12.5px]", accent ? "text-white/55" : "text-slate")}>{label}</p>
      <p className="mt-2 text-[28px] font-semibold tracking-[-0.035em] tabular-nums">{value}</p>
      {hint && <p className={cn("mt-1 text-[12px]", accent ? "text-white/45" : "text-slate")}>{hint}</p>}
    </div>
  );
}
