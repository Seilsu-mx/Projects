import type { Metadata } from "next";
import { BellRing, BookOpenCheck, Calculator, FileBadge, Gavel, KeyRound } from "lucide-react";
import { ProductPage } from "@/components/marketing/product-page";

export const metadata: Metadata = { title: "LAND IT Compliance — Tax and corporate maintenance", description: "Tax registration, accounting and ongoing corporate compliance in Mexico through vetted local professionals." };

export default function CompliancePage() {
  return (
    <ProductPage
      brand="LAND IT Compliance"
      title={<>Stay compliant. <span className="text-slate-2">Long after day one.</span></>}
      description="Incorporation is the start. Tax registration, accounting and corporate obligations keep your company in good standing — handled by local professionals, organized by LAND IT."
      features={[
        { Icon: FileBadge, title: "Tax registration", body: "Assistance registering your company with the SAT to obtain its RFC." },
        { Icon: KeyRound, title: "e.firma guidance", body: "Prepare for the SAT appointment where your legal representative obtains the company e.firma. We never store your private keys." },
        { Icon: Calculator, title: "Accounting & filings", body: "Monthly and annual obligations handled by licensed accountants from our network." },
        { Icon: Gavel, title: "Corporate maintenance", body: "Annual shareholder resolutions, registry updates and changes to your corporate records." },
        { Icon: BookOpenCheck, title: "Foreign investment reporting", body: "Guidance on RNIE registration and periodic reporting where applicable." },
        { Icon: BellRing, title: "Compliance reminders", body: "A calendar of upcoming obligations so nothing is missed." },
      ]}
      included={["RFC registration assistance", "e.firma appointment preparation", "Accountant coordination", "Obligation calendar and reminders"]}
      notIncluded={["Storing your e.firma private key or password", "Filing taxes with your credentials without authorization", "Providing tax advice ourselves", "Guaranteeing outcomes with authorities"]}
      stagesTitle="Registrations covered"
      stageKeys={["tax_registration", "electronic_signature", "company_activated"]}
    />
  );
}
