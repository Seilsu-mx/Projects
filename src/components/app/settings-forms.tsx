"use client";

import { useActionState } from "react";
import { Field } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { FormAlert, SubmitButton } from "@/components/ui/form-bits";
import { changePasswordAction, updateProfileAction } from "@/server/actions/settings";
import type { FormState } from "@/server/actions/auth";

export function ProfileForm({ name, email }: { name: string; email: string }) {
  const [state, action] = useActionState<FormState, FormData>(updateProfileAction, {});
  return (
    <form action={action} className="space-y-4">
      {state.message && <FormAlert tone={state.ok ? "success" : "error"}>{state.message}</FormAlert>}
      <Field label="Full name" htmlFor="name" error={state.errors?.name}><Input id="name" name="name" defaultValue={name} autoComplete="name" /></Field>
      <Field label="Email" htmlFor="email" hint="Contact support to change your sign-in email."><Input id="email" value={email} disabled /></Field>
      <SubmitButton className="w-auto" size="sm" pendingLabel="Saving">Save profile</SubmitButton>
    </form>
  );
}

export function PasswordForm() {
  const [state, action] = useActionState<FormState, FormData>(changePasswordAction, {});
  const e = state.errors ?? {};
  return (
    <form action={action} className="space-y-4">
      {state.message && <FormAlert>{state.message}</FormAlert>}
      <Field label="Current password" htmlFor="current" error={e.current}><Input id="current" name="current" type="password" autoComplete="current-password" /></Field>
      <Field label="New password" htmlFor="password" error={e.password} hint="At least 10 characters, with letters and numbers."><Input id="password" name="password" type="password" autoComplete="new-password" /></Field>
      <Field label="Confirm new password" htmlFor="confirm" error={e.confirm}><Input id="confirm" name="confirm" type="password" autoComplete="new-password" /></Field>
      <p className="text-[12.5px] text-slate">Changing your password signs you out on every device.</p>
      <SubmitButton className="w-auto" size="sm" pendingLabel="Updating">Change password</SubmitButton>
    </form>
  );
}
