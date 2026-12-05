import type { Metadata } from "next";
import { LifeBuoy } from "lucide-react";
import { EmptyState, PageHeader } from "@/components/app/page-header";

export const metadata: Metadata = { title: "Support" };

export default function Page() {
  return (
    <div className="space-y-8">
      <PageHeader title="Support" />
      <EmptyState Icon={LifeBuoy} title="Talk to your case team" description="Case-specific messaging with your case team arrives in Phase 2. For now, contact us from the website." />
    </div>
  );
}
