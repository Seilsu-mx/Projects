import "server-only";
import { randomUUID } from "node:crypto";
import type { EmailProvider, ESignatureProvider, KycProvider, PaymentsProvider, StorageProvider } from "./types";

/* ───────────────────────── MOCK implementations ─────────────────────────
 * Labeled MOCK. They log to the server console and return fake references
 * prefixed with "mock_". Swap via env (EMAIL_PROVIDER=resend, etc.) once real
 * credentials are configured. Government procedures have NO integration —
 * they are tracked manually by operations with documentary evidence.
 */

const mockEmail: EmailProvider = {
  mode: "mock",
  async send(msg) {
    const id = `mock_email_${randomUUID()}`;
    console.info(`\n[MOCK EMAIL] ${id}\n  to: ${msg.to}\n  subject: ${msg.subject}\n  ---\n${msg.text.split("\n").map((l) => "  " + l).join("\n")}\n`);
    return { id };
  },
};

const mockStorage: StorageProvider = {
  mode: "mock",
  async createUploadUrl({ key }) {
    return { url: `/api/mock-storage/upload?key=${encodeURIComponent(key)}`, expiresAt: new Date(Date.now() + 5 * 60_000) };
  },
  async createDownloadUrl({ key, expiresInSeconds = 300 }) {
    return { url: `/api/mock-storage/view?key=${encodeURIComponent(key)}`, expiresAt: new Date(Date.now() + expiresInSeconds * 1000) };
  },
};

const mockPayments: PaymentsProvider = {
  mode: "mock",
  async createCheckout({ orderId }) {
    return { checkoutUrl: `/app/payments?mockCheckout=${orderId}`, ref: `mock_pay_${randomUUID()}` };
  },
};

const mockKyc: KycProvider = {
  mode: "mock",
  async startVerification({ subjectId }) {
    return { sessionUrl: `/app/onboarding?mockKyc=${subjectId}`, ref: `mock_kyc_${randomUUID()}` };
  },
};

const mockESign: ESignatureProvider = {
  mode: "mock",
  async createEnvelope() {
    return { envelopeId: `mock_env_${randomUUID()}` };
  },
};

function pick<T>(name: string, envVar: string | undefined, mock: T): T {
  if (!envVar || envVar === "mock" || envVar === "console") return mock;
  // Live adapters (resend, s3, stripe, ...) are added in Phase 4–5.
  console.warn(`[integrations] ${name} provider "${envVar}" not implemented yet — using MOCK.`);
  return mock;
}

export const integrations = {
  email: pick("email", process.env.EMAIL_PROVIDER, mockEmail),
  storage: pick("storage", process.env.STORAGE_PROVIDER, mockStorage),
  payments: pick("payments", process.env.PAYMENTS_PROVIDER, mockPayments),
  kyc: pick("kyc", process.env.KYC_PROVIDER, mockKyc),
  esign: pick("esign", process.env.ESIGN_PROVIDER, mockESign),
};
