import "server-only";
import { createHash } from "node:crypto";

/** Accepted upload types, detected from file content (magic bytes), never from the name. */
export const ALLOWED_UPLOADS: Record<string, number[]> = {
  "application/pdf": [0x25, 0x50, 0x44, 0x46], // %PDF
  "image/png": [0x89, 0x50, 0x4e, 0x47],
  "image/jpeg": [0xff, 0xd8, 0xff],
};
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

export async function readUpload(file: FormDataEntryValue | null): Promise<{ ok: true; buf: Buffer; type: string; name: string; sha256: string } | { ok: false; message: string }> {
  if (!(file instanceof File) || file.size === 0) return { ok: false, message: "Choose a file to upload." };
  if (file.size > MAX_UPLOAD_BYTES) return { ok: false, message: "Files must be 10 MB or smaller." };
  const buf = Buffer.from(await file.arrayBuffer());
  const type = Object.entries(ALLOWED_UPLOADS).find(([, magic]) => magic.every((b, i) => buf[i] === b))?.[0];
  if (!type) return { ok: false, message: "Upload a PDF, PNG or JPG file." };
  return { ok: true, buf, type, name: file.name.slice(0, 200), sha256: createHash("sha256").update(buf).digest("hex") };
}
