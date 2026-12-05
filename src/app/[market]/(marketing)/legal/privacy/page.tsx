import type { Metadata } from "next";
import { LegalDocument } from "@/components/marketing/legal-layout";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <LegalDocument title="Privacy Policy (Aviso de Privacidad)" updated="Draft — not yet in force">
      <p>This notice is structured to align with Mexico’s Federal Law on the Protection of Personal Data Held by Private Parties and its regulations. Final content must be validated by counsel.</p>
      <h2>1. Data controller</h2>
      <p>Legal name, address and privacy contact of the LAND IT. operating entity — to be completed.</p>
      <h2>2. Personal data we process</h2>
      <ul>
        <li>Identification and contact data: name, nationality, date of birth, email, phone and address.</li>
        <li>Tax identification data, where applicable.</li>
        <li>Identity documents and corporate documentation you upload.</li>
        <li>Information about shareholders and beneficial owners you provide.</li>
        <li>Payment and billing information processed by our payment provider.</li>
      </ul>
      <h2>3. Purposes</h2>
      <h3>Primary purposes</h3>
      <ul>
        <li>Creating and managing your account.</li>
        <li>Coordinating the incorporation and related corporate procedures you request.</li>
        <li>Identity verification and compliance with applicable legal obligations.</li>
        <li>Billing and customer support.</li>
      </ul>
      <h3>Secondary purposes</h3>
      <p>Product updates and service communications. You may opt out at any time.</p>
      <h2>4. Transfers</h2>
      <p>We share data with notaries, public brokers, lawyers, accountants, translators and financial institutions only as needed to deliver the services you request, and with authorities when legally required.</p>
      <h2>5. ARCO rights</h2>
      <p>You may exercise your rights of Access, Rectification, Cancellation and Opposition, and revoke consent, by contacting our privacy team. The procedure and response times will be described here.</p>
      <h2>6. Security and retention</h2>
      <p>We apply administrative, technical and physical safeguards, including encrypted transport, private document storage, time-limited access links, role-based access and audit logging. Data is retained only as long as necessary for the purposes above and applicable legal obligations.</p>
      <h2>7. Changes to this notice</h2>
      <p>We will publish any changes on this page.</p>
    </LegalDocument>
  );
}
