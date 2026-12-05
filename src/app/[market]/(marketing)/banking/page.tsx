import type { Metadata } from "next";
import { CalendarCheck, ClipboardCheck, CreditCard, FileStack, Landmark, UserCheck } from "lucide-react";
import { ProductPage } from "@/components/marketing/product-page";

export const metadata: Metadata = { title: "LAND IT Banking — Business banking assistance", description: "Prepare a complete Mexican business bank account application. Approval is always decided by the bank." };

export default function BankingPage() {
  return (
    <ProductPage
      brand="LAND IT Banking"
      title={<>Banking assistance. <span className="text-slate-2">Ready before the bank asks.</span></>}
      description="Opening a business account in Mexico depends on complete, consistent documentation. We help you assemble it, prepare your application and coordinate next steps. The bank decides."
      features={[
        { Icon: ClipboardCheck, title: "Application readiness", body: "A checklist built from your company’s actual documents, so you know what’s missing before you apply." },
        { Icon: UserCheck, title: "Beneficial owner KYC", body: "Collect identity and ownership information for every beneficial owner once, in the format banks expect." },
        { Icon: FileStack, title: "Corporate document pack", body: "Deed, RFC and powers of attorney assembled into a single, consistent package." },
        { Icon: CalendarCheck, title: "Appointment coordination", body: "Many banks require an in-person visit by the legal representative. We help plan it." },
        { Icon: Landmark, title: "Financial partners", body: "We’re building relationships with financial institutions. Partners will be listed here only once agreements are signed." },
        { Icon: CreditCard, title: "Payments infrastructure", body: "Guidance on payment acceptance and treasury tools once your account is open." },
      ]}
      included={["Document checklist for your bank", "KYC information collection", "Application preparation support", "Appointment planning"]}
      notIncluded={["Opening accounts on your behalf", "Guaranteeing account approval", "Holding or moving your funds", "Acting as a bank or financial institution"]}
      stagesTitle="Where banking fits in your process"
      stageKeys={["tax_registration", "electronic_signature", "banking_assistance", "company_activated"]}
    />
  );
}
