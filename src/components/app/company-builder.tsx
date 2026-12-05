"use client";

import * as React from "react";
import { AlertTriangle, Building, Check, Info, Plus, Trash2, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { Field } from "@/components/ui/label";
import { Input, Select, Textarea } from "@/components/ui/input";
import { useRouter } from "next/navigation";
import { useMarketHref } from "@/components/routing/market-context";
import type { MarketDefinition } from "@/config/markets/types";
import { isForeign, reviewFlagsFor, validateCompany, type CompanyDraft, type Holder } from "@/lib/domain/company-rules";
import { saveCompany } from "@/server/actions/customer";
import { FormAlert } from "@/components/ui/form-bits";
import { cn } from "@/lib/utils";

type State = CompanyDraft;

const services = ["Tax registration (RFC)", "e.firma appointment", "Banking assistance", "Accounting", "Registered address"];

export function CompanyBuilder({ market, initial }: { market: MarketDefinition; initial: CompanyDraft }) {
  const router = useRouter();
  const mhref = useMarketHref();
  const [s, setS] = React.useState<State>(initial);
  const [savedAt, setSavedAt] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [pending, startTransition] = React.useTransition();

  const persist = (submit: boolean) =>
    startTransition(async () => {
      setError(null);
      const res = await saveCompany(s, submit);
      if (!res.ok) return setError(res.message ?? "Something went wrong.");
      if (res.idMap && Object.keys(res.idMap).length) {
        const map = res.idMap;
        setS((v) => ({ ...v, holders: v.holders.map((h) => ({ ...h, id: map[h.id] ?? h.id })), legalRep: map[v.legalRep] ?? v.legalRep }));
      }
      setSavedAt(new Date().toLocaleTimeString());
      if (submit) router.push(mhref("/app?submitted=1"));
    });
  const save = () => persist(false);

  const { issues, total, entity } = validateCompany(s, market);
  const foreign = s.holders.filter((h) => isForeign(h.country, market));
  const corporate = s.holders.filter((h) => h.kind === "CORPORATE");
  const flags = reviewFlagsFor(s, market);
  void foreign;

  const update = (patch: Partial<State>) => setS((v) => ({ ...v, ...patch }));
  const updateHolder = (id: string, patch: Partial<Holder>) => update({ holders: s.holders.map((h) => (h.id === id ? { ...h, ...patch } : h)) });

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        <Card>
          <CardHeader><CardTitle>1 · Company type</CardTitle></CardHeader>
          <CardBody className="grid gap-3 sm:grid-cols-2">
            {market.entityTypes.map((e) => (
              <button
                key={e.code}
                type="button"
                onClick={() => update({ entity: e.code })}
                aria-pressed={s.entity === e.code}
                className={cn("rounded-[12px] border p-4 text-left transition-all", s.entity === e.code ? "border-ink bg-white shadow-card ring-1 ring-ink" : "border-line hover:border-[#cfd3d8]")}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[15px] font-semibold">{e.shortName}</span>
                  {s.entity === e.code && <span className="grid size-5 place-items-center rounded-full bg-ink text-accent"><Check className="size-3" strokeWidth={3} /></span>}
                </div>
                <p className="mt-1.5 text-[12.5px] leading-snug text-slate">{e.summary}</p>
              </button>
            ))}
          </CardBody>
          {entity && (
            <div className="mx-5 mb-5 flex gap-2.5 rounded-[10px] border border-line bg-mist-2 p-3.5 text-[13px] text-ink-2">
              <Info className="mt-0.5 size-4 shrink-0 text-slate" />
              <ul className="space-y-1">{entity.considerations.map((c) => <li key={c}>{c}</li>)}</ul>
            </div>
          )}
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>2 · Shareholders & ownership</CardTitle>
            <span className={cn("font-mono text-[12px]", Math.abs(total - 100) < 0.001 ? "text-green-700" : "text-amber-700")}>{total}% / 100%</span>
          </CardHeader>
          <CardBody className="space-y-3">
            <div className="flex h-2 overflow-hidden rounded-full bg-mist">
              {s.holders.map((h, i) => <span key={h.id} style={{ width: `${Math.min(100, Number(h.pct) || 0)}%` }} className={i % 2 === 0 ? "bg-ink" : "bg-accent"} />)}
            </div>
            {s.holders.map((h, i) => (
              <div key={h.id} className="grid gap-3 rounded-[12px] border border-line p-3.5 sm:grid-cols-[120px_1fr_1fr_90px_36px] sm:items-end">
                <Field label="Type" htmlFor={`k-${h.id}`}>
                  <Select id={`k-${h.id}`} value={h.kind} onChange={(e) => updateHolder(h.id, { kind: e.target.value as Holder["kind"] })}>
                    <option value="INDIVIDUAL">Individual</option>
                    <option value="CORPORATE">Company</option>
                  </Select>
                </Field>
                <Field label={h.kind === "CORPORATE" ? "Company name" : "Full legal name"} htmlFor={`n-${h.id}`} required>
                  <Input id={`n-${h.id}`} value={h.name} onChange={(e) => updateHolder(h.id, { name: e.target.value })} />
                </Field>
                <Field label="Country" htmlFor={`c-${h.id}`} required>
                  <Input id={`c-${h.id}`} value={h.country} placeholder="e.g. Spain" onChange={(e) => updateHolder(h.id, { country: e.target.value })} />
                </Field>
                <Field label="%" htmlFor={`p-${h.id}`} required>
                  <Input id={`p-${h.id}`} type="number" min={0} max={100} step="0.01" value={h.pct} onChange={(e) => updateHolder(h.id, { pct: Number(e.target.value) })} />
                </Field>
                <Button type="button" variant="ghost" size="icon" aria-label={`Remove shareholder ${i + 1}`} disabled={s.holders.length === 1} onClick={() => update({ holders: s.holders.filter((x) => x.id !== h.id) })}><Trash2 /></Button>
              </div>
            ))}
            <Button type="button" variant="secondary" size="sm" onClick={() => update({ holders: [...s.holders, { id: `new-${Date.now()}`, kind: "INDIVIDUAL", name: "", country: "", pct: 0 }] })}><Plus /> Add shareholder</Button>
          </CardBody>
        </Card>

        <Card>
          <CardHeader><CardTitle>3 · Capital, administration & representation</CardTitle></CardHeader>
          <CardBody className="grid gap-4 sm:grid-cols-2">
            <Field label="Initial capital" htmlFor="capital" required hint="Your professional confirms any legal minimums.">
              <div className="flex gap-2">
                <Input id="capital" inputMode="numeric" value={s.capital} onChange={(e) => update({ capital: e.target.value.replace(/[^\d]/g, "") })} />
                <Select aria-label="Currency" value={s.currency} onChange={(e) => update({ currency: e.target.value as State["currency"] })} className="w-24">
                  <option>MXN</option><option>USD</option>
                </Select>
              </div>
            </Field>
            <Field label="Administration" htmlFor="admin" required>
              <Select id="admin" value={s.admin} onChange={(e) => update({ admin: e.target.value as State["admin"] })}>
                <option value="SOLE_ADMINISTRATOR">Sole administrator</option>
                <option value="BOARD">Board of directors</option>
              </Select>
            </Field>
            <Field label="Legal representative" htmlFor="rep" required className="sm:col-span-2">
              <Select id="rep" value={s.legalRep} onChange={(e) => update({ legalRep: e.target.value })}>
                <option value="">Select a person</option>
                {s.holders.filter((h) => h.kind === "INDIVIDUAL" && h.name).map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
                <option value="local">A local representative (coordinated by LAND IT.)</option>
              </Select>
            </Field>
          </CardBody>
        </Card>

        <Card>
          <CardHeader><CardTitle>4 · Business activity & services</CardTitle></CardHeader>
          <CardBody className="space-y-5">
            <Field label="What will the company do?" htmlFor="activity" required hint="Used to check foreign investment restrictions and tax registration.">
              <Textarea id="activity" value={s.activity} onChange={(e) => update({ activity: e.target.value })} />
            </Field>
            <fieldset>
              <legend className="mb-2 text-[13px] font-medium">Additional services <span className="font-normal text-slate">(optional)</span></legend>
              <div className="flex flex-wrap gap-2">
                {services.map((sv) => {
                  const on = s.services.includes(sv);
                  return (
                    <button key={sv} type="button" aria-pressed={on} onClick={() => update({ services: on ? s.services.filter((x) => x !== sv) : [...s.services, sv] })} className={cn("rounded-full border px-3 py-1.5 text-[13px] transition-colors", on ? "border-ink bg-ink text-white" : "border-line hover:border-[#cfd3d8]")}>
                      {sv}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          </CardBody>
        </Card>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
        <Card>
          <CardHeader><CardTitle>Summary</CardTitle></CardHeader>
          <CardBody className="space-y-3 text-[13px]">
            <Row k="Type" v={entity?.shortName ?? "—"} />
            <Row k="Shareholders" v={`${s.holders.length} (${corporate.length} corporate)`} />
            <Row k="Capital" v={s.capital ? `${Number(s.capital).toLocaleString()} ${s.currency}` : "—"} />
            <Row k="Administration" v={s.admin === "BOARD" ? "Board" : "Sole administrator"} />
          </CardBody>
        </Card>
        {flags.length > 0 && (
          <Card>
            <CardBody>
              <p className="flex items-center gap-1.5 text-[13px] font-semibold"><AlertTriangle className="size-4 text-amber-600" /> Professional review needed</p>
              <ul className="mt-2.5 space-y-1.5">
                {flags.map((f) => <li key={f} className="text-[12.5px] text-slate">• {market.reviewTriggers.find((t) => t.key === f)?.label}</li>)}
              </ul>
            </CardBody>
          </Card>
        )}
        <Card>
          <CardBody className="space-y-3">
            {issues.length > 0 ? (
              <ul className="space-y-1.5">{issues.map((i) => <li key={i} className="flex gap-2 text-[12.5px] text-slate"><span className="mt-1.5 size-1 shrink-0 rounded-full bg-amber-500" />{i}</li>)}</ul>
            ) : (
              <p className="flex items-center gap-1.5 text-[13px] text-green-700"><Check className="size-4" /> Ready for professional review</p>
            )}
            {error && <FormAlert>{error}</FormAlert>}
            <Button className="w-full" disabled={issues.length > 0 || pending} onClick={() => persist(true)}>{pending ? "Saving…" : "Submit for professional review"}</Button>
            <Button variant="secondary" className="w-full" disabled={pending} onClick={save}>Save and continue later</Button>
            {savedAt && <p className="text-center text-[12px] text-slate">Saved at {savedAt}</p>}
            <p className="text-[11.5px] leading-snug text-slate">We don’t recommend a structure automatically. An authorized professional validates the final structure.</p>
          </CardBody>
        </Card>
        <div className="flex items-center gap-4 px-1 text-[12px] text-slate"><span className="inline-flex items-center gap-1"><User className="size-3.5" /> Individual</span><span className="inline-flex items-center gap-1"><Building className="size-3.5" /> Company</span></div>
      </aside>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return <div className="flex justify-between gap-4"><span className="text-slate">{k}</span><span className="text-right font-medium">{v}</span></div>;
}
