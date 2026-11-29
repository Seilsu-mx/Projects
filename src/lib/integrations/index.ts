import "server-only";
import { randomUUID } from "node:crypto";
import { putObject, signedDownloadUrl } from "./local-storage";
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
  async put({ key, body }) {
    await putObject(key, body);
  },
  async createUploadUrl() {
    throw new Error("Direct uploads are not available with mock storage; upload through the app.");
  },
  async createDownloadUrl({ key, expiresInSeconds = 300 }) {
    return signedDownloadUrl(key, expiresInSeconds);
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
