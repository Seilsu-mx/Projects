import type { Metadata } from "next";
import { CreditCard } from "lucide-react";
import { EmptyState, PageHeader } from "@/components/app/page-header";
import { requirePermission } from "@/server/guards";

export const metadata: Metadata = { title: "Payments" };

export default async function AdminPaymentsPage() {
  await requirePermission("payments:read");
  return (
    <div className="space-y-6">
      <PageHeader title="Payments" />
      <EmptyState Icon={CreditCard} title="Payments arrive in Phase 4" description="Orders, invoices, refunds and Stripe reconciliation. The data model is in place; the payment provider is mocked." />
    </div>
  );
}
