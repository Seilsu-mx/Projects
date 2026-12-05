import type { Metadata } from "next";
import { Archive, Building2, FileText, Network, PieChart, Users } from "lucide-react";
import { ProductPage } from "@/components/marketing/product-page";

export const metadata: Metadata = { title: "LAND IT Business — Company formation", description: "Incorporate your Mexican company remotely: structure, shareholders and corporate records, coordinated with authorized professionals." };

export default function BusinessPage() {
  return (
    <ProductPage
      brand="LAND IT Business"
      title={<>Incorporate in Mexico. <span className="text-slate-2">Without the paper chase.</span></>}
      description="Define your company, add shareholders and track incorporation in one workspace. Authorized professionals validate your structure and perform every legal act."
      features={[
        { Icon: Building2, title: "Company builder", body: "Configure entity type, capital, administration and legal representative with contextual guidance at each step." },
        { Icon: Users, title: "Shareholders, individual or corporate", body: "Add people or companies from any country. We flag apostille, translation and beneficial-ownership needs early." },
        { Icon: PieChart, title: "Ownership that adds up", body: "Define percentages and capital contributions with built-in validation before professional review." },
        { Icon: Network, title: "Coordinated professionals", body: "Notaries, public brokers and lawyers from our local network — matched to your case and tracked in one timeline." },
        { Icon: FileText, title: "Bylaws, reviewed", body: "Draft documents are prepared and reviewed by professionals. Nothing is final until they validate it." },
        { Icon: Archive, title: "Corporate records vault", body: "Your deed, registry evidence and corporate documents, stored privately and always accessible." },
      ]}
      included={["Entity type guidance", "Name authorization request", "Bylaws preparation via professionals", "Notary scheduling and coordination", "Commercial registry follow-up", "Private document vault"]}
      notIncluded={["Acting as notary or public broker", "Choosing your structure without review", "Guaranteeing authority timelines", "Signing on your behalf without authorization"]}
      stagesTitle="Stages covered by LAND IT Business"
      stageKeys={["kyc_verification", "corporate_structure", "name_authorization", "power_of_attorney", "legal_documentation", "notarial_incorporation", "commercial_registry"]}
    />
  );
}
