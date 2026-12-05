"use client";

import * as React from "react";
import { Plus, X } from "lucide-react";
import { ActionForm, Submit } from "@/components/admin/action-form";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Field } from "@/components/ui/label";
import { PROVIDER_KINDS, providerKindLabels } from "@/lib/domain/providers";
import { saveProvider, setProviderActive, verifyProvider } from "@/server/actions/admin";

export type ProviderFormValues = {
  id?: string;
  kind: string;
  name: string;
  coverage: string;
  email: string;
  phone: string;
  website: string;
  license: string;
  availability: string;
  notes: string;
};

const blank: ProviderFormValues = { kind: "NOTARY", name: "", coverage: "", email: "", phone: "", website: "", license: "", availability: "", notes: "" };

function ProviderFields({ v }: { v: ProviderFormValues }) {
  const p = v.id ?? "new";
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {v.id && <input type="hidden" name="id" value={v.id} />}
      <Field label="Name" htmlFor={`pn-${p}`}><Input id={`pn-${p}`} name="name" defaultValue={v.name} required /></Field>
      <Field label="Type" htmlFor={`pk-${p}`}>
        <Select id={`pk-${p}`} name="kind" defaultValue={v.kind}>{PROVIDER_KINDS.map((k) => <option key={k} value={k}>{providerKindLabels[k]}</option>)}</Select>
      </Field>
      <Field label="License / registration no." htmlFor={`pl-${p}`} hint="Required for verification. Changing it voids verification."><Input id={`pl-${p}`} name="license" defaultValue={v.license} placeholder="e.g. Notaría Pública No. 123, CDMX" /></Field>
      <Field label="Coverage" htmlFor={`pc-${p}`} optional hint="Comma-separated states or cities."><Input id={`pc-${p}`} name="coverage" defaultValue={v.coverage} placeholder="CDMX, Estado de México" /></Field>
      <Field label="Email" htmlFor={`pe-${p}`} optional><Input id={`pe-${p}`} name="email" type="email" defaultValue={v.email} /></Field>
      <Field label="Phone" htmlFor={`pp-${p}`} optional><Input id={`pp-${p}`} name="phone" defaultValue={v.phone} /></Field>
      <Field label="Website" htmlFor={`pw-${p}`} optional><Input id={`pw-${p}`} name="website" defaultValue={v.website} /></Field>
      <Field label="Availability" htmlFor={`pa-${p}`} optional><Input id={`pa-${p}`} name="availability" defaultValue={v.availability} placeholder="e.g. Appointments within 5 business days" /></Field>
      <Field label="Internal notes" htmlFor={`pno-${p}`} optional className="sm:col-span-2"><Textarea id={`pno-${p}`} name="notes" defaultValue={v.notes} className="min-h-16" placeholder="Contracted pricing, contact person, SLA…" /></Field>
    </div>
  );
}

export function AddProvider() {
  const [open, setOpen] = React.useState(false);
  if (!open) return <Button size="sm" onClick={() => setOpen(true)}><Plus /> Add provider</Button>;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/30 p-4 backdrop-blur-sm" role="dialog" aria-modal aria-label="Add provider">
      <div className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-[var(--radius-xl)] bg-white p-6 shadow-float">
        <div className="mb-4 flex items-center justify-between"><h2 className="text-[17px] font-semibold">Add provider</h2><button onClick={() => setOpen(false)} aria-label="Close" className="grid size-8 place-items-center rounded-md hover:bg-mist"><X className="size-4" /></button></div>
        <ActionForm action={async (prev, fd) => { const r = await saveProvider(prev, fd); if (r.ok) setOpen(false); return r; }}>
          <ProviderFields v={blank} />
          <div className="flex justify-end gap-2"><Button type="button" variant="ghost" size="sm" onClick={() => setOpen(false)}>Cancel</Button><Submit>Add provider</Submit></div>
        </ActionForm>
      </div>
    </div>
  );
}

export function EditProvider({ v }: { v: ProviderFormValues }) {
  const [open, setOpen] = React.useState(false);
  if (!open) return <button type="button" onClick={() => setOpen(true)} className="text-[12.5px] font-medium underline-offset-2 hover:underline">Edit</button>;
  return (
    <div className="mt-4 border-t border-line-2 pt-4">
      <ActionForm action={saveProvider}>
        <ProviderFields v={v} />
        <div className="flex justify-end gap-2"><Button type="button" variant="ghost" size="sm" onClick={() => setOpen(false)}>Close</Button><Submit>Save</Submit></div>
      </ActionForm>
    </div>
  );
}

export function VerifyProvider({ id, verified }: { id: string; verified: boolean }) {
  return (
    <ActionForm action={verifyProvider} compact>
      <input type="hidden" name="providerId" value={id} />
      {verified && <input type="hidden" name="revoke" value="1" />}
      <Submit variant={verified ? "ghost" : "secondary"} className={verified ? "h-7 px-2 text-[12px] text-slate" : undefined}>{verified ? "Revoke verification" : "Verify credentials"}</Submit>
    </ActionForm>
  );
}

export function ToggleProvider({ id, active, verified }: { id: string; active: boolean; verified: boolean }) {
  return (
    <ActionForm action={setProviderActive} compact>
      <input type="hidden" name="providerId" value={id} />
      <input type="hidden" name="active" value={active ? "0" : "1"} />
      <Submit variant={active ? "ghost" : "primary"} disabled={!active && !verified} title={!active && !verified ? "Legal must verify credentials first" : undefined} className={active ? "h-7 px-2 text-[12px] text-slate" : undefined}>{active ? "Deactivate" : "Activate"}</Submit>
    </ActionForm>
  );
}
