import type { Metadata } from "next";
import { Settings } from "lucide-react";
import { EmptyState, PageHeader } from "@/components/app/page-header";

export const metadata: Metadata = { title: "Settings" };

export default function Page() {
  return (
    <div className="space-y-8">
      <PageHeader title="Settings" />
      <EmptyState Icon={Settings} title="Account settings" description="Profile, password, sessions and notification preferences arrive in Phase 2." />
    </div>
  );
}
