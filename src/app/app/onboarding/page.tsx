import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { OnboardingFlow } from "@/components/app/onboarding-flow";

export const metadata: Metadata = { title: "Onboarding" };

export default function OnboardingPage() {
  return (
    <div className="space-y-8">
      <PageHeader title="Onboarding" description="A few questions to set up your case. You can save and come back anytime." />
      <OnboardingFlow />
    </div>
  );
}
