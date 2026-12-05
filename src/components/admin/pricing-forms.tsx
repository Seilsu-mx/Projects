"use client";

import { ActionForm, Submit } from "@/components/admin/action-form";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Field } from "@/components/ui/label";
import { savePackage, saveEstimate } from "@/server/actions/admin";

const major = (minor: number | null | undefined) => (minor == null ? "" : String(minor / 100));

export type PackageValues = { id: string; code: string; name: string; summary: string; footnote: string; includes: string[]; featured: boolean; active: boolean; fees: Record<string, number | null> };

export function PackageForm({ p }: { p: PackageValues }) {
  return (
    <ActionForm action={savePackage}>
      <input type="hidden" name="packageId" value={p.id} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Name" htmlFor={`n-${p.id}`}><Input id={`n-${p.id}`} name="name" defaultValue={p.name} required /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Fee · MXN" htmlFor={`m-${p.id}`}><Input id={`m-${p.id}`} name="fee_MXN" inputMode="decimal" defaultValue={major(p.fees.MXN)} className="font-mono" required /></Field>
          <Field label="Fee · USD" htmlFor={`u-${p.id}`} optional><Input id={`u-${p.id}`} name="fee_USD" inputMode="decimal" defaultValue={major(p.fees.USD)} className="font-mono" /></Field>
        </div>
        <Field label="Summary" htmlFor={`s-${p.id}`} className="sm:col-span-2"><Input id={`s-${p.id}`} name="summary" defaultValue={p.summary} required /></Field>
        <Field label="Included (one per line)" htmlFor={`i-${p.id}`}><Textarea id={`i-${p.id}`} name="includes" defaultValue={p.includes.join("\n")} className="min-h-40 text-[13px]" /></Field>
        <div className="space-y-3">
          <Field label="Price footnote (shown with *)" htmlFor={`f-${p.id}`} optional><Textarea id={`f-${p.id}`} name="footnote" defaultValue={p.footnote} className="min-h-24 text-[13px]" /></Field>
          <label className="flex items-center gap-2 text-[13px]"><input type="checkbox" name="featured" defaultChecked={p.featured} /> Featured (“most popular”)</label>
          <label className="flex items-center gap-2 text-[13px]"><input type="checkbox" name="active" defaultChecked={p.active} /> Shown on the website</label>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3">
        <p className="text-[12px] text-slate">Amounts in whole currency units (e.g. 24900). Changes go live on the pricing page immediately and are audited.</p>
        <Submit>Save {p.name}</Submit>
      </div>
    </ActionForm>
  );
}

export type EstimateValues = { kind: string; label: string; description: string; per: string; low: Record<string, number | null>; high: Record<string, number | null> };

export function EstimateForm({ e }: { e: EstimateValues }) {
  return (
    <ActionForm action={saveEstimate}>
      <input type="hidden" name="kind" value={e.kind} />
      <div className="grid gap-3 md:grid-cols-[1fr_1fr_160px]">
        <Field label="Name" htmlFor={`el-${e.kind}`}><Input id={`el-${e.kind}`} name="label" defaultValue={e.label} required /></Field>
        <Field label="Description" htmlFor={`ed-${e.kind}`}><Input id={`ed-${e.kind}`} name="description" defaultValue={e.description} /></Field>
        <Field label="Counted per" htmlFor={`ep-${e.kind}`}>
          <Select id={`ep-${e.kind}`} name="per" defaultValue={e.per}>
            <option value="case">Case</option>
            <option value="document">Document</option>
            <option value="foreign_shareholder">Foreign shareholder</option>
          </Select>
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {(["MXN", "USD"] as const).flatMap((c) => [
          <Field key={`l${c}`} label={`Low · ${c}`} htmlFor={`lo-${e.kind}-${c}`}><Input id={`lo-${e.kind}-${c}`} name={`low_${c}`} inputMode="decimal" defaultValue={major(e.low[c])} className="font-mono" /></Field>,
          <Field key={`h${c}`} label={`High · ${c}`} htmlFor={`hi-${e.kind}-${c}`}><Input id={`hi-${e.kind}-${c}`} name={`high_${c}`} inputMode="decimal" defaultValue={major(e.high[c])} className="font-mono" /></Field>,
        ])}
      </div>
      <div className="flex justify-end"><Submit variant="secondary">Save estimate</Submit></div>
    </ActionForm>
  );
}
