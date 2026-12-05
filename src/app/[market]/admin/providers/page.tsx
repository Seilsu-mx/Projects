import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { EmptyState, PageHeader } from "@/components/app/page-header";
import { Badge } from "@/components/ui/badge";
import { AddProvider, EditProvider, ToggleProvider, VerifyProvider } from "@/components/admin/provider-forms";
import { providerKindLabels, type ProviderKind } from "@/lib/domain/providers";
import { can } from "@/lib/auth/rbac";
import { requirePermission } from "@/server/guards";
import { requestMarket } from "@/server/market";
import { listProviders } from "@/server/admin/queries";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Providers" };

type Contact = { email?: string | null; phone?: string | null; website?: string | null };

export default async function ProvidersPage() {
  const user = await requirePermission("providers:manage");
  const market = await requestMarket();
  const providers = await listProviders(market.code);
  const canVerify = can(user.role, "providers:verify");
  return (
    <div className="space-y-6">
      <PageHeader
        title="Providers"
        description="Notaries, public brokers, lawyers, accountants, translators and banking partners. Legal verifies credentials before a provider can be activated and assigned to cases."
        actions={<AddProvider />}
      />
      {providers.length ? (
        <div className="grid gap-3 md:grid-cols-2">
          {providers.map((p) => {
            const contact = (p.contact ?? {}) as Contact;
            const license = (p.credentials as { license?: string | null } | null)?.license ?? "";
            const status = p.active ? { label: "Active", tone: "success" as const } : p.verifiedAt ? { label: "Verified · inactive", tone: "neutral" as const } : { label: "Pending verification", tone: "warning" as const };
            return (
              <div key={p.id} className="rounded-[var(--radius-lg)] border border-line bg-white p-5 shadow-soft">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0"><p className="text-[14.5px] font-semibold">{p.name}</p><p className="text-[12.5px] text-slate">{providerKindLabels[p.kind as ProviderKind] ?? p.kind}</p></div>
                  <Badge tone={status.tone} dot>{status.label}</Badge>
                </div>
                <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-line-2 pt-4 text-[12.5px]">
                  <div className="col-span-2"><dt className="text-slate">License</dt><dd className="mt-0.5">{license || <span className="text-amber-700">Missing</span>}{p.verifiedAt && <span className="text-slate"> · verified {formatDate(p.verifiedAt.toISOString())}</span>}</dd></div>
                  <div><dt className="text-slate">Coverage</dt><dd className="mt-0.5">{p.coverage.join(", ") || "—"}</dd></div>
                  <div><dt className="text-slate">Active cases</dt><dd className="mt-0.5 tabular-nums">{p._count.assignments}</dd></div>
                  <div className="col-span-2"><dt className="text-slate">Contact</dt><dd className="mt-0.5 break-words">{[contact.email, contact.phone, contact.website].filter(Boolean).join(" · ") || "—"}</dd></div>
                  {p.availability && <div className="col-span-2"><dt className="text-slate">Availability</dt><dd className="mt-0.5">{p.availability}</dd></div>}
                </dl>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line-2 pt-3">
                  <EditProvider v={{ id: p.id, kind: p.kind, name: p.name, coverage: p.coverage.join(", "), email: contact.email ?? "", phone: contact.phone ?? "", website: contact.website ?? "", license, availability: p.availability ?? "", notes: p.notes ?? "" }} />
                  <div className="flex flex-wrap items-start gap-2">
                    {canVerify && <VerifyProvider id={p.id} verified={!!p.verifiedAt} />}
                    <ToggleProvider id={p.id} active={p.active} verified={!!p.verifiedAt} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState Icon={ShieldCheck} title="No providers yet" description="Add the notaries, brokers and other professionals you work with. They stay inactive until Legal verifies their credentials." />
      )}
    </div>
  );
}
