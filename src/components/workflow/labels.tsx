import { Building, Cpu, MapPin, Scale, User } from "lucide-react";
import type { StepActor, StepMode } from "@/config/markets/types";
import { cn } from "@/lib/utils";

export const actorMeta: Record<StepActor, { label: string; description: string; Icon: typeof User; className: string }> = {
  customer: { label: "You", description: "An action you complete in the platform.", Icon: User, className: "border-line bg-white text-ink-2" },
  platform: { label: "LAND IT.", description: "Coordinated or automated by the platform.", Icon: Cpu, className: "border-ink bg-ink text-white" },
  professional: { label: "Professional", description: "Performed by an authorized professional.", Icon: Scale, className: "border-blue-200 bg-blue-50 text-blue-800" },
  authority: { label: "Authority", description: "Decided by a government authority.", Icon: Building, className: "border-amber-200 bg-amber-50 text-amber-800" },
};

export function ActorTag({ actor, className, audience = "customer" }: { actor: StepActor; className?: string; audience?: "customer" | "staff" }) {
  const m = actorMeta[actor];
  const label = audience === "staff" && actor === "customer" ? "Customer" : m.label;
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11.5px] font-medium leading-5", m.className, className)}>
      <m.Icon className="size-3" strokeWidth={2} />
      {label}
    </span>
  );
}

export function ModeTag({ mode, className }: { mode: StepMode; className?: string }) {
  if (mode === "in_person_required")
    return (
      <span className={cn("inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-[11.5px] font-medium leading-5 text-red-800", className)}>
        <MapPin className="size-3" /> In person
      </span>
    );
  if (mode === "in_person_possible")
    return (
      <span className={cn("inline-flex items-center gap-1 rounded-full border border-dashed border-[#d4d7dc] px-2 py-0.5 text-[11.5px] font-medium leading-5 text-slate", className)}>
        <MapPin className="size-3" /> May require attendance
      </span>
    );
  return null;
}
