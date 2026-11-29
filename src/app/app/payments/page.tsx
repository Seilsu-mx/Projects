import type { Metadata } from "next";
import { Receipt } from "lucide-react";
import { EmptyState, PageHeader } from "@/components/app/page-header";

export const metadata: Metadata = { title: "Payments" };

export default function Page() {
  return (
    <div className="space-y-8">
      <PageHeader title="Payments" />
      <EmptyState Icon={Receipt} title="No invoices yet" description="Invoices, payment status and refunds will appear here. Payments run through a mocked provider until Stripe is configured." />
    </div>
  );
}
