"use client";

import * as React from "react";
import { useActionState } from "react";
import Link from "@/components/routing/link";
import { Eye, EyeOff, MailCheck } from "lucide-react";
import { Field } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { FormAlert, SubmitButton } from "@/components/ui/form-bits";
import { forgotPasswordAction, resetPasswordAction, signInAction, signUpAction, type FormState } from "@/server/actions/auth";

function PasswordInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  const [show, setShow] = React.useState(false);
  return (
    <div className="relative">
      <Input {...props} type={show ? "text" : "password"} className="pr-10" />
      <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-1.5 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-md text-slate hover:bg-mist hover:text-ink">
        {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  );
}

function DevLink({ href }: { href?: string }) {
  if (!href) return null;
  return (
    <FormAlert tone="info">
      <span className="font-medium">Development mode:</span> email is mocked.{" "}
      <a href={href} className="font-medium underline underline-offset-2">Open the link</a>
    </FormAlert>
  );
}

function SocialPlaceholder() {
  return (
    <>
      <div className="my-6 flex items-center gap-3 text-[12px] text-slate">
        <span className="h-px flex-1 bg-line" /> or <span className="h-px flex-1 bg-line" />
      </div>
      <div className="grid grid-cols-2 gap-2">
        {["Google", "Apple"].map((p) => (
          <button key={p} type="button" disabled title="Coming soon" className="flex h-10 items-center justify-center gap-2 rounded-[9px] border border-line text-[13.5px] font-medium text-slate disabled:cursor-not-allowed">
            {p} <span className="rounded bg-mist px-1.5 py-px text-[10.5px]">Soon</span>
          </button>
        ))}
      </div>
    </>
  );
}

export function SignInForm({ callbackUrl, notice }: { callbackUrl?: string; notice?: string }) {
  const [state, action] = useActionState<FormState, FormData>(signInAction, {});
  const e = state.errors ?? {};
  return (
    <form action={action} noValidate className="space-y-4">
      {notice && <FormAlert tone="success">{notice}</FormAlert>}
      {state.message && <FormAlert>{state.message}</FormAlert>}
      <input type="hidden" name="callbackUrl" value={callbackUrl ?? ""} />
      <Field label="Email" htmlFor="email" error={e.email}>
        <Input id="email" name="email" type="email" autoComplete="email" autoFocus aria-invalid={!!e.email} />
      </Field>
      <Field label="Password" htmlFor="password" error={e.password}>
        <PasswordInput id="password" name="password" autoComplete="current-password" aria-invalid={!!e.password} />
      </Field>
      <div className="flex justify-end">
        <Link href="/forgot-password" className="text-[13px] text-slate hover:text-ink">Forgot password?</Link>
      </div>
      <SubmitButton size="lg" pendingLabel="Signing in">Sign in</SubmitButton>
      <SocialPlaceholder />
    </form>
  );
}

export function SignUpForm({ pkg }: { pkg?: string }) {
  const [state, action] = useActionState<FormState, FormData>(signUpAction, {});
  const e = state.errors ?? {};
  if (state.ok)
    return (
      <div className="text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-full bg-ink text-accent"><MailCheck className="size-5" /></span>
        <h1 className="mt-6 text-[26px] font-semibold tracking-[-0.03em]">Check your email</h1>
        <p className="mt-2 text-[15px] text-slate">{state.message} Click it to activate your account.</p>
        <div className="mt-6 text-left"><DevLink href={state.devLink} /></div>
      </div>
    );
  return (
    <form action={action} noValidate className="space-y-4">
      {state.message && <FormAlert>{state.message}</FormAlert>}
      {pkg && <input type="hidden" name="package" value={pkg} />}
      <Field label="Full name" htmlFor="name" required error={e.name}>
        <Input id="name" name="name" autoComplete="name" autoFocus aria-invalid={!!e.name} />
      </Field>
      <Field label="Email" htmlFor="email" required error={e.email}>
        <Input id="email" name="email" type="email" autoComplete="email" aria-invalid={!!e.email} />
      </Field>
      <Field label="Password" htmlFor="password" required error={e.password} hint="At least 10 characters, with letters and numbers.">
        <PasswordInput id="password" name="password" autoComplete="new-password" aria-invalid={!!e.password} />
      </Field>
      <label className="flex items-start gap-2.5 text-[13px] leading-snug text-slate">
        <input type="checkbox" name="terms" className="mt-0.5 size-4 rounded border-line accent-ink" aria-invalid={!!e.terms} />
        <span>
          I agree to the <Link href="/legal/terms" className="text-ink underline underline-offset-2">Terms</Link> and acknowledge the{" "}
          <Link href="/legal/privacy" className="text-ink underline underline-offset-2">Privacy Policy</Link>.
        </span>
      </label>
      {e.terms && <p className="text-xs text-danger">{e.terms}</p>}
      <SubmitButton size="lg" pendingLabel="Creating account">Create account</SubmitButton>
      <SocialPlaceholder />
    </form>
  );
}

export function ForgotPasswordForm() {
  const [state, action] = useActionState<FormState, FormData>(forgotPasswordAction, {});
  const e = state.errors ?? {};
  return (
    <form action={action} noValidate className="space-y-4">
      {state.ok ? <FormAlert tone="success">{state.message}</FormAlert> : state.message && <FormAlert>{state.message}</FormAlert>}
      <DevLink href={state.devLink} />
      <Field label="Email" htmlFor="email" error={e.email}>
        <Input id="email" name="email" type="email" autoComplete="email" autoFocus aria-invalid={!!e.email} />
      </Field>
      <SubmitButton size="lg" pendingLabel="Sending">Send reset link</SubmitButton>
    </form>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, action] = useActionState<FormState, FormData>(resetPasswordAction, {});
  const e = state.errors ?? {};
  return (
    <form action={action} noValidate className="space-y-4">
      {state.message && <FormAlert>{state.message}</FormAlert>}
      <input type="hidden" name="token" value={token} />
      <Field label="New password" htmlFor="password" error={e.password} hint="At least 10 characters, with letters and numbers.">
        <PasswordInput id="password" name="password" autoComplete="new-password" autoFocus aria-invalid={!!e.password} />
      </Field>
      <Field label="Confirm password" htmlFor="confirm" error={e.confirm}>
        <PasswordInput id="confirm" name="confirm" autoComplete="new-password" aria-invalid={!!e.confirm} />
      </Field>
      <SubmitButton size="lg" pendingLabel="Saving">Set new password</SubmitButton>
    </form>
  );
}
