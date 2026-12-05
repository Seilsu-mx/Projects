"use client";

import { useActionState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Field } from "@/components/ui/label";
import { Input, Select, Textarea } from "@/components/ui/input";
import { FormAlert, SubmitButton } from "@/components/ui/form-bits";
import { contactAction } from "@/server/actions/contact";
import type { FormState } from "@/server/actions/auth";
import Link from "@/components/routing/link";

export function ContactForm() {
  const [state, action] = useActionState<FormState, FormData>(contactAction, {});
  if (state.ok)
    return (
      <div className="flex flex-col items-center rounded-[var(--radius-xl)] border border-line bg-white px-8 py-16 text-center shadow-card">
        <span className="grid size-12 place-items-center rounded-full bg-ink text-accent"><CheckCircle2 className="size-6" /></span>
        <h2 className="mt-6 text-[22px] font-semibold tracking-[-0.025em]">Message sent</h2>
        <p className="mt-2 max-w-sm text-[15px] text-slate">{state.message}</p>
      </div>
    );
  const e = state.errors ?? {};
  return (
    <form action={action} noValidate className="space-y-5 rounded-[var(--radius-xl)] border border-line bg-white p-6 shadow-card md:p-8">
      {state.message && <FormAlert>{state.message}</FormAlert>}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Full name" htmlFor="name" required error={e.name}><Input id="name" name="name" autoComplete="name" aria-invalid={!!e.name} required /></Field>
        <Field label="Work email" htmlFor="email" required error={e.email}><Input id="email" name="email" type="email" autoComplete="email" aria-invalid={!!e.email} required /></Field>
        <Field label="Company" htmlFor="company" optional><Input id="company" name="company" autoComplete="organization" /></Field>
        <Field label="Country of residence" htmlFor="country" optional><Input id="country" name="country" autoComplete="country-name" /></Field>
      </div>
      <Field label="What can we help with?" htmlFor="topic" required error={e.topic}>
        <Select id="topic" name="topic" defaultValue="incorporation">
          <option value="incorporation">Incorporating a company</option>
          <option value="banking">Banking assistance</option>
          <option value="compliance">Accounting & compliance</option>
          <option value="partnership">Becoming a provider or partner</option>
          <option value="other">Something else</option>
        </Select>
      </Field>
      <Field label="Message" htmlFor="message" required error={e.message} hint="Tell us about your business and where you are in the process.">
        <Textarea id="message" name="message" rows={5} aria-invalid={!!e.message} required />
      </Field>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <SubmitButton size="lg" pendingLabel="Sending">Send message</SubmitButton>
      <p className="text-center text-[12.5px] text-slate">We use your details only to respond. See our <Link href="/legal/privacy" className="underline underline-offset-2">Privacy Policy</Link>.</p>
    </form>
  );
}
