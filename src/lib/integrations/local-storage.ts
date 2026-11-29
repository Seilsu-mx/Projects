import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * MOCK object storage backed by the local filesystem (development only).
 * Files live in STORAGE_DIR (default ./.storage, gitignored, never under
 * /public). Access is only through HMAC-signed, expiring URLs — the same
 * contract the S3 adapter will satisfy with presigned URLs.
 */
// On Vercel only /tmp is writable (and ephemeral), so previews fall back there.
const ROOT = path.resolve(process.env.STORAGE_DIR ?? (process.env.VERCEL ? "/tmp/landit-storage" : ".storage"));

function safePath(key: string) {
  if (!/^[a-zA-Z0-9/_.-]+$/.test(key) || key.includes("..")) throw new Error("Invalid storage key");
  const p = path.join(ROOT, key);
  if (!p.startsWith(ROOT + path.sep)) throw new Error("Invalid storage key");
  return p;
}

function secret() {
  const s = process.env.AUTH_SECRET;
  if (!s) throw new Error("AUTH_SECRET is required for signed storage URLs");
  return s;
}

export function sign(key: string, exp: number) {
  return createHmac("sha256", secret()).update(`${key}:${exp}`).digest("base64url");
}

export function verifySignature(key: string, exp: number, sig: string) {
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) return false;
  const a = Buffer.from(sign(key, exp));
  const b = Buffer.from(sig);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function putObject(key: string, data: Buffer) {
  const p = safePath(key);
  await mkdir(path.dirname(p), { recursive: true });
  await writeFile(p, data, { mode: 0o600 });
}

export async function getObject(key: string) {
  return readFile(safePath(key));
}

export function signedDownloadUrl(key: string, expiresInSeconds = 300) {
  const exp = Math.floor(Date.now() / 1000) + expiresInSeconds;
  return { url: `/api/storage/object?key=${encodeURIComponent(key)}&exp=${exp}&sig=${sign(key, exp)}`, expiresAt: new Date(exp * 1000) };
}
