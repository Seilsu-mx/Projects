export const PROVIDER_KINDS = ["NOTARY", "PUBLIC_BROKER", "LAWYER", "ACCOUNTANT", "CORPORATE_SERVICES", "LOCAL_REPRESENTATIVE", "BANKING_PARTNER", "TRANSLATOR"] as const;
export type ProviderKind = (typeof PROVIDER_KINDS)[number];

export const providerKindLabels: Record<ProviderKind, string> = {
  NOTARY: "Notary public",
  PUBLIC_BROKER: "Public broker (corredor público)",
  LAWYER: "Lawyer",
  ACCOUNTANT: "Accountant",
  CORPORATE_SERVICES: "Corporate services",
  LOCAL_REPRESENTATIVE: "Local representative",
  BANKING_PARTNER: "Banking partner",
  TRANSLATOR: "Certified translator",
};
