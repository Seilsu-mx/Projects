import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { OnboardingFlow } from "@/components/app/onboarding-flow";
import { requireUser } from "@/server/guards";
import { getOrCreateCustomer } from "@/server/customer/queries";

export const metadata: Metadata = { title: "Onboarding" };

export default async function OnboardingPage() {
  const user = await requireUser();
  const customer = await getOrCreateCustomer(user.id);
  const draft = customer.onboardingDraft;
  const data = (draft?.data ?? {}) as Record<string, string>;
  const step = draft ? (draft.step === "done" ? 2 : Number(draft.step) || 0) : 0;
  return (
    <div className="space-y-8">
      <PageHeader title="Onboarding" description="A few questions to set up your case. Your answers save to your account, so you can come back anytime." />
      <OnboardingFlow initialStep={step} initialData={data} />
    </div>
  );
}
