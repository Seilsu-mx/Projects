"use client";
import { useFormStatus } from "react-dom";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function SubmitButton({ children, pendingLabel, className, ...props }: ButtonProps & { pendingLabel?: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} aria-busy={pending} className={cn("w-full", className)} {...props}>
      {pending ? (
        <>
          <Loader2 className="animate-spin" /> {pendingLabel ?? "Please wait"}
        </>
      ) : (
        children
      )}
    </Button>
  );
}

export function FormAlert({ tone = "error", children }: { tone?: "error" | "success" | "info"; children: React.ReactNode }) {
  const Icon = tone === "success" ? CheckCircle2 : AlertCircle;
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "flex gap-2.5 rounded-[10px] border px-3.5 py-3 text-[13.5px] leading-snug",
        tone === "error" && "border-red-200 bg-red-50 text-red-900",
        tone === "success" && "border-green-200 bg-green-50 text-green-900",
        tone === "info" && "border-line bg-mist-2 text-ink-2",
      )}
    >
      <Icon className="mt-px size-4 shrink-0" />
      <div className="min-w-0 break-words">{children}</div>
    </div>
  );
}
