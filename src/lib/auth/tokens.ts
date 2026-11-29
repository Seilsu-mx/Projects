import "server-only";
import { createHash, randomBytes } from "node:crypto";

/** Opaque single-use token. Only the SHA-256 hash is persisted. */
export function createToken() {
  const token = randomBytes(32).toString("base64url");
  return { token, tokenHash: hashToken(token) };
}

export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}
