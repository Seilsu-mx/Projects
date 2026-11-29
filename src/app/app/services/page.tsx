import type { Metadata } from "next";
import { Sparkles } from "lucide-react";
import { EmptyState, PageHeader } from "@/components/app/page-header";

export const metadata: Metadata = { title: "Services" };

export default function Page() {
  return (
    <div className="space-y-8">
      <PageHeader title="Services" />
      <EmptyState Icon={Sparkles} title="Additional services" description="Accounting, registered address, compliance calendars and more will be available to add to your company." />
    </div>
  );
}
