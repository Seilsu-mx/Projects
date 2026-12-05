"use client";

import * as React from "react";
import Link from "@/components/routing/link";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { Field } from "@/components/ui/label";
import { Input, Select } from "@/components/ui/input";
import { FormAlert } from "@/components/ui/form-bits";
import { completeOnboarding, saveOnboardingDraft } from "@/server/actions/customer";
import { cn } from "@/lib/utils";

type FieldDef = { name: string; label: string; required?: boolean; type?: string; hint?: string; options?: string[]; full?: boolean };
const steps: { key: string; title: string; description: string; fields: FieldDef[] }[] = [
  {
    key: "personal",
    title: "About you",
    description: "We need this to verify your identity and prepare corporate documents.",
    fields: [
      { name: "legalName", label: "Full legal name", required: true, hint: "Exactly as it appears on your passport.", full: true },
      { name: "nationality", label: "Nationality", required: true },
      { name: "residence", label: "Country of residence", required: true },
      { name: "dob", label: "Date of birth", required: true, type: "date" },
      { name: "phone", label: "Phone", required: true, type: "tel" },
      { name: "address", label: "Residential address", required: true, full: true },
      { name: "taxId", label: "Tax identification number", hint: "Your home-country tax ID, if you have one.", full: true },
    ],
  },
  {
    key: "business",
    title: "Your business",
    description: "Tell us what you’re planning. Nothing here is final until a professional reviews it.",
    fields: [
      { name: "names", label: "Company name preferences", required: true, hint: "Up to three options, separated by commas.", full: true },
      { name: "activity", label: "Business activity", required: true, full: true },
      { name: "market", label: "Intended market", required: true, options: ["Mexico"] },
      { name: "entity", label: "Preferred legal entity", options: ["Not sure yet", "S.A. de C.V.", "S.A.P.I. de C.V.", "S. de R.L. de C.V.", "S.A.S."] },
      { name: "shareholders", label: "Number of shareholders", required: true, type: "number" },
      { name: "capital", label: "Estimated initial capital", hint: "Approximate amount and currency." },
      { name: "ownership", label: "Ownership percentages", hint: "e.g. 60 / 40", full: true },
      { name: "timeline", label: "Preferred timeline", options: ["As soon as possible", "Within 1–2 months", "Within 3–6 months", "Just exploring"] },
    ],
  },
];

export function OnboardingFlow({ initialStep = 0, initialData = {} }: { initialStep?: number; initialData?: Record<string, string> }) {
  const [step, setStep] = React.useState(Math.min(initialStep, steps.length));
  const [data, setData] = React.useState<Record<string, string>>({ market: "Mexico", ...initialData });
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [saved, setSaved] = React.useState(false);
  const [message, setMessage] = React.useState<string | null>(null);
  const [pending, startTransition] = React.useTransition();

  const persist = (nextStep = step) =>
    startTransition(async () => {
      const res = await saveOnboardingDraft({ step: nextStep, data });
      if (!res.ok) return setMessage(res.message ?? "Could not save.");
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    });

  const validate = () => {
    const e: Record<string, string> = {};
    for (const f of steps[step].fields) if (f.required && !data[f.name]?.trim()) e[f.name] = "Required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => {
    if (!validate()) return;
    setMessage(null);
    if (step === steps.length - 1) {
      startTransition(async () => {
        const res = await completeOnboarding(data);
        if (!res.ok) {
          setErrors(res.errors ?? {});
          setMessage(res.message ?? "Please review your answers.");
          const firstBad = steps.findIndex((s) => s.fields.some((f) => res.errors?.[f.name]));
          if (firstBad >= 0) setStep(firstBad);
          return;
        }
        setStep(steps.length);
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
      return;
    }
    const n = step + 1;
    setStep(n);
    persist(n);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const done = step >= steps.length;

  return (
    <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
      <ol className="flex gap-2 lg:flex-col">
        {[...steps.map((s) => s.title), "Review"].map((t, i) => (
          <li key={t} className={cn("flex flex-1 items-center gap-2.5 rounded-md px-2 py-2 text-[13.5px] lg:flex-none", i === step ? "bg-mist font-medium" : "text-slate")}>
            <span className={cn("grid size-6 shrink-0 place-items-center rounded-full border text-[11px]", i < step ? "border-ink bg-ink text-white" : i === step ? "border-ink" : "border-line")}>
              {i < step ? <Check className="size-3" strokeWidth={3} /> : i + 1}
            </span>
            <span className="hidden sm:inline">{t}</span>
          </li>
        ))}
      </ol>

      {done ? (
        <Card>
          <CardBody className="py-10 text-center">
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-ink text-accent"><Check className="size-5" strokeWidth={2.5} /></span>
            <h2 className="mt-5 text-[22px] font-semibold tracking-[-0.025em]">Onboarding complete</h2>
            <p className="mx-auto mt-2 max-w-md text-[14.5px] text-slate">Your answers are saved to your account. Next, configure your company structure in the builder.</p>
            <div className="mt-6 flex justify-center gap-2">
              <Button variant="secondary" onClick={() => setStep(0)}>Edit answers</Button>
              <Button asChild><Link href="/app/company">Open company builder <ArrowRight /></Link></Button>
            </div>
          </CardBody>
        </Card>
      ) : (
        <Card>
          <CardBody className="p-6 md:p-8">
            <h2 className="text-[20px] font-semibold tracking-[-0.025em]">{steps[step].title}</h2>
            <p className="mt-1 text-[14px] text-slate">{steps[step].description} Fields marked <span className="text-danger">*</span> are required.</p>
            {message && <div className="mt-4"><FormAlert>{message}</FormAlert></div>}
            <div className="mt-7 grid gap-5 sm:grid-cols-2">
              {steps[step].fields.map((f) => (
                <Field key={f.name} label={f.label} htmlFor={f.name} required={f.required} optional={!f.required} hint={f.hint} error={errors[f.name]} className={f.full ? "sm:col-span-2" : ""}>
                  {f.options ? (
                    <Select id={f.name} value={data[f.name] ?? ""} onChange={(e) => setData({ ...data, [f.name]: e.target.value })} aria-invalid={!!errors[f.name]}>
                      <option value="">Select</option>
                      {f.options.map((o) => <option key={o}>{o}</option>)}
                    </Select>
                  ) : (
                    <Input id={f.name} type={f.type ?? "text"} value={data[f.name] ?? ""} onChange={(e) => setData({ ...data, [f.name]: e.target.value })} aria-invalid={!!errors[f.name]} />
                  )}
                </Field>
              ))}
            </div>
            <div className="mt-8 flex flex-col-reverse justify-between gap-3 border-t border-line-2 pt-6 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                {step > 0 && <Button variant="ghost" onClick={() => setStep(step - 1)}><ArrowLeft /> Back</Button>}
                <button type="button" onClick={() => persist()} className="text-[13px] text-slate hover:text-ink">{saved ? "Saved ✓" : "Save and continue later"}</button>
              </div>
              <Button onClick={next} disabled={pending}>{pending ? "Saving…" : step === steps.length - 1 ? "Finish" : "Continue"} <ArrowRight /></Button>
            </div>
          </CardBody>
        </Card>
      )}
    </div>
  );
}
