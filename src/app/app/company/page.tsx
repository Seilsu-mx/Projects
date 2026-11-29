import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { CompanyBuilder } from "@/components/app/company-builder";
import { defaultMarket } from "@/config/markets";

export const metadata: Metadata = { title: "Company builder" };

export default function CompanyPage() {
  return (
    <div className="space-y-8">
      <PageHeader title="Company builder" description="Configure your company. Contextual guidance explains each option and its limitations." />
      <CompanyBuilder market={defaultMarket} />
    </div>
  );
}
