"use client";

import * as React from "react";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-bits";
import { cn } from "@/lib/utils";
import type { AdminResult } from "@/server/actions/admin";

type Action = (prev: AdminResult, fd: FormData) => Promise<AdminResult>;

/**
 * Form bound to an admin server action. Shows the action's result inline and
 * optionally resets after success (notes, uploads). Server re-validates all input.
 */
export function ActionForm({
  action,
  children,
  className,
  resetOnSuccess,
  compact,
}: {
  action: Action;
  children: React.ReactNode;
  className?: string;
  resetOnSuccess?: boolean;
  compact?: boolean;
}) {
  const [state, formAction] = useActionState(action, { ok: false } as AdminResult);
  const ref = React.useRef<HTMLFormElement>(null);
  React.useEffect(() => {
    if (state.ok && resetOnSuccess) ref.current?.reset();
  }, [state, resetOnSuccess]);
  return (
    <form ref={ref} action={formAction} className={cn(compact ? "space-y-2" : "space-y-3", className)}>
      {children}
      {state.message && <FormAlert tone={state.ok ? "success" : "error"}>{state.message}</FormAlert>}
    </form>
  );
}

export function Submit({ children, pendingLabel, className, ...props }: ButtonProps & { pendingLabel?: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="sm" disabled={pending} aria-busy={pending} className={className} {...props}>
      {pending ? <><Loader2 className="animate-spin" /> {pendingLabel ?? "Saving"}</> : children}
    </Button>
  );
}
