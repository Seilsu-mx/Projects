import type { Metadata } from "next";
import { Users } from "lucide-react";
import { EmptyState, PageHeader } from "@/components/app/page-header";

export const metadata: Metadata = { title: "Shareholders" };

export default function Page() {
  return (
    <div className="space-y-8">
      <PageHeader title="Shareholders" />
      <EmptyState Icon={Users} title="Shareholder management arrives in Phase 2" description="Invite shareholders to complete their own KYC, track beneficial ownership and keep ownership records current." />
    </div>
  );
}
