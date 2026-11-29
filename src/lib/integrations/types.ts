/**
 * Integration ports. Every external service is behind an interface with a
 * clearly labeled MOCK implementation. Mocks never pretend to reach real
 * providers or government systems. See docs/DECISIONS.md ADR-007.
 */
export type IntegrationMode = "mock" | "live";

export interface EmailProvider {
  readonly mode: IntegrationMode;
  send(msg: { to: string; subject: string; text: string }): Promise<{ id: string }>;
}

export interface StorageProvider {
  readonly mode: IntegrationMode;
  /** Server-side write (used for validated uploads that pass through the app). */
  put(input: { key: string; body: Buffer; contentType: string }): Promise<void>;
  /** Returns a short-lived signed URL for a direct upload. Keys are private. */
  createUploadUrl(input: { key: string; contentType: string; maxBytes: number }): Promise<{ url: string; expiresAt: Date }>;
  /** Returns a short-lived signed URL for viewing. Never a public URL. */
  createDownloadUrl(input: { key: string; expiresInSeconds?: number }): Promise<{ url: string; expiresAt: Date }>;
}

export interface PaymentsProvider {
  readonly mode: IntegrationMode;
  createCheckout(input: { orderId: string; currency: string; lines: { description: string; amountMinor: number }[] }): Promise<{ checkoutUrl: string; ref: string }>;
}

export interface KycProvider {
  readonly mode: IntegrationMode;
  startVerification(input: { subjectId: string; email: string }): Promise<{ sessionUrl: string; ref: string }>;
}

export interface ESignatureProvider {
  readonly mode: IntegrationMode;
  createEnvelope(input: { documentId: string; signers: { name: string; email: string }[] }): Promise<{ envelopeId: string }>;
}
