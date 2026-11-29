"use client";

import * as React from "react";
import { useActionState } from "react";
import { Loader2, RefreshCw, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-bits";
import { Input, Select } from "@/components/ui/input";
import { Field } from "@/components/ui/label";
import { uploadDocument } from "@/server/actions/customer";

type R = { ok: boolean; message?: string };

/** Inline upload / replace for an existing document row. */
export function DocumentUploadButton({ documentId, replace }: { documentId: string; replace?: boolean }) {
  const [state, action, pending] = useActionState<R, FormData>(uploadDocument, { ok: false });
  const ref = React.useRef<HTMLInputElement>(null);
  const formRef = React.useRef<HTMLFormElement>(null);
  return (
    <form ref={formRef} action={action} className="flex flex-col items-start gap-1.5 md:items-end">
      <input type="hidden" name="documentId" value={documentId} />
      <input ref={ref} type="file" name="file" accept="application/pdf,image/png,image/jpeg" className="sr-only" aria-label="Choose file" onChange={() => formRef.current?.requestSubmit()} />
      <Button type="button" size="sm" variant={replace ? "primary" : "secondary"} disabled={pending} onClick={() => ref.current?.click()}>
        {pending ? <Loader2 className="animate-spin" /> : replace ? <RefreshCw /> : <Upload />}
        {pending ? "Uploading" : replace ? "Replace" : "Upload"}
      </Button>
      {state.message && <span className={state.ok ? "text-[12px] text-green-700" : "text-[12px] text-danger"} role="status">{state.message}</span>}
    </form>
  );
}

/** Upload an additional document not in the required list. */
export function AddDocumentForm({ categories }: { categories: { key: string; label: string }[] }) {
  const [state, action, pending] = useActionState<R, FormData>(uploadDocument, { ok: false });
  const [open, setOpen] = React.useState(false);
  if (!open) return <Button size="sm" onClick={() => setOpen(true)}><Upload /> Upload document</Button>;
  return (
    <form action={action} className="w-full space-y-3 rounded-[var(--radius-lg)] border border-line bg-white p-4 shadow-card sm:w-[420px]">
      {state.message && <FormAlert tone={state.ok ? "success" : "error"}>{state.message}</FormAlert>}
      <Field label="Category" htmlFor="category" required>
        <Select id="category" name="category" defaultValue={categories[0]?.key}>{categories.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}</Select>
      </Field>
      <Field label="Document name" htmlFor="label" required><Input id="label" name="label" placeholder="e.g. Bank reference letter" /></Field>
      <Field label="File" htmlFor="file" required hint="PDF, PNG or JPG, up to 10 MB."><Input id="file" name="file" type="file" accept="application/pdf,image/png,image/jpeg" className="py-1.5" /></Field>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(false)}>Cancel</Button>
        <Button type="submit" size="sm" disabled={pending}>{pending ? "Uploading…" : "Upload"}</Button>
      </div>
    </form>
  );
}
