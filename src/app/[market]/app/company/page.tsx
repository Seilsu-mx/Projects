import type { Metadata } from "next";
import Link from "@/components/routing/link";
import { Lock } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { CompanyBuilder } from "@/components/app/company-builder";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { defaultMarket } from "@/config/markets";
import { requireUser } from "@/server/guards";
import { companyToDraft, getActiveCompany } from "@/server/customer/queries";

export const metadata: Metadata = { title: "Company builder" };

export default async function CompanyPage() {
  const user = await requireUser();
  const company = await getActiveCompany(user.id);
  const initial = company ? companyToDraft(company) : companyToDraftEmpty();

  if (company && company.status !== "DRAFT") {
    const entity = defaultMarket.entityTypes.find((e) => e.code === company.entityTypeCode);
    return (
      <div className="space-y-8">
        <PageHeader title="Company" description="Your proposed structure has been submitted and is under professional review." />
        <Card>
          <CardBody className="space-y-5 p-6">
            <p className="flex items-center gap-2 text-[13px] text-slate"><Lock className="size-4" /> Changes now go through your case team so the review stays consistent.</p>
            <dl className="grid gap-5 text-[14px] sm:grid-cols-2">
              <div><dt className="text-slate">Name preferences</dt><dd className="mt-1 font-medium">{company.namePreferences.join(" · ") || "—"}</dd></div>
              <div><dt className="text-slate">Proposed structure</dt><dd className="mt-1 font-medium">{entity?.shortName ?? "—"}</dd></div>
              <div><dt className="text-slate">Initial capital</dt><dd className="mt-1 font-medium">{company.initialCapitalMinor ? `${(Number(company.initialCapitalMinor) / 100).toLocaleString()} ${company.capitalCurrency}` : "—"}</dd></div>
              <div><dt className="text-slate">Administration</dt><dd className="mt-1 font-medium">{company.administration === "BOARD" ? "Board of directors" : "Sole administrator"}</dd></div>
              <div className="sm:col-span-2"><dt className="text-slate">Business activity</dt><dd className="mt-1">{company.businessActivity}</dd></div>
            </dl>
            <ul className="divide-y divide-line-2 rounded-[10px] border border-line">
              {company.shareholders.map((s) => (
                <li key={s.id} className="flex items-center justify-between px-4 py-3 text-[14px]">
                  <span>{s.fullName} <span className="text-slate">· {s.kind === "CORPORATE" ? "Company" : "Individual"} · {s.residenceCountry}</span>{s.isLegalRep && <span className="ml-2 rounded bg-mist px-1.5 py-0.5 text-[11px]">Legal rep.</span>}</span>
                  <span className="font-mono">{s.ownershipBps / 100}%</span>
                </li>
              ))}
            </ul>
            <Button asChild variant="secondary" size="sm"><Link href="/app/progress">View progress</Link></Button>
          </CardBody>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageHeader title="Company builder" description="Configure your company. Contextual guidance explains each option and its limitations. Your progress is saved to your account." />
      <CompanyBuilder market={defaultMarket} initial={initial} />
    </div>
  );
}

function companyToDraftEmpty() {
  return { entity: "", holders: [{ id: "new-1", kind: "INDIVIDUAL" as const, name: "", country: "", pct: 100 }], capital: "", currency: "MXN" as const, admin: "SOLE_ADMINISTRATOR" as const, legalRep: "", activity: "", services: [], names: [] };
}
