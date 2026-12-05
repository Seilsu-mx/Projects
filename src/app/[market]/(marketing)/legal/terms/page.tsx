import type { Metadata } from "next";
import { LegalDocument } from "@/components/marketing/legal-layout";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = { title: "Terms and Conditions" };

export default function TermsPage() {
  return (
    <LegalDocument title="Terms and Conditions" updated="Draft — not yet in force">
      <h2>1. About LAND IT.</h2>
      <p>{siteConfig.legalDisclaimer}</p>
      <h2>2. The services</h2>
      <p>LAND IT. provides a technology platform to organize information, collect documents, coordinate independent professionals and track the progress of corporate procedures. Legal acts are performed exclusively by duly authorized professionals. Decisions by government authorities and financial institutions are outside LAND IT.’s control.</p>
      <h2>3. Your account</h2>
      <ul>
        <li>You must provide accurate, complete and current information.</li>
        <li>You are responsible for keeping your credentials confidential.</li>
        <li>You authorize LAND IT. to share your information with professionals assigned to your case, solely for providing the services.</li>
      </ul>
      <h2>4. Fees, third-party costs and refunds</h2>
      <p>LAND IT. service fees are shown per package. Notarial fees, government fees, translations, apostilles and other third-party costs are itemized separately. Refund conditions will be detailed here.</p>
      <h2>5. Remote procedures and physical attendance</h2>
      <p>Not every procedure can be completed remotely. Some steps may require the attendance of a shareholder or legal representative. LAND IT. will indicate these requirements as early as possible.</p>
      <h2>6. Limitations</h2>
      <p>LAND IT. does not guarantee timelines or outcomes that depend on authorities, notaries or banks. Information on the platform is general and does not constitute legal or tax advice.</p>
      <h2>7. Governing law</h2>
      <p>To be defined by counsel.</p>
    </LegalDocument>
  );
}
