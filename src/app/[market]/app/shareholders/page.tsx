import type { Metadata } from "next";
import Link from "@/components/routing/link";
import { Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState, PageHeader } from "@/components/app/page-header";
import { requireUser } from "@/server/guards";
import { getActiveCompany } from "@/server/customer/queries";

export const metadata: Metadata = { title: "Shareholders" };

export default async function ShareholdersPage() {
  const user = await requireUser();
  const company = await getActiveCompany(user.id);
  const holders = company?.shareholders.filter((s) => s.fullName) ?? [];
  return (
    <div className="space-y-8">
      <PageHeader title="Shareholders" description="Owners of your company, their ownership and verification status." actions={company?.status === "DRAFT" ? <Button asChild size="sm" variant="secondary"><Link href="/app/company">Edit in builder</Link></Button> : undefined} />
      {holders.length === 0 ? (
        <EmptyState Icon={Users} title="No shareholders yet" description="Add shareholders and ownership percentages in the company builder." action={<Button asChild><Link href="/app/company">Open company builder</Link></Button>} />
      ) : (
        <Card className="overflow-hidden">
          <ul className="divide-y divide-line-2">
            {holders.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
                <span className="grid size-9 place-items-center rounded-full bg-mist text-[13px] font-semibold">{s.fullName[0]}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-medium">{s.fullName}</p>
                  <p className="text-[12.5px] text-slate">{s.kind === "CORPORATE" ? "Company" : "Individual"} · {s.residenceCountry || "—"}{s.isLegalRep && " · Legal representative"}</p>
                </div>
                <Badge tone={s.kycStatus === "VERIFIED" ? "success" : "muted"} dot>{s.kycStatus === "VERIFIED" ? "KYC verified" : "KYC pending"}</Badge>
                <span className="w-16 text-right font-mono text-[14px]">{s.ownershipBps / 100}%</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
