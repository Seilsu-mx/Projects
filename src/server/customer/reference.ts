import "server-only";
import { randomInt } from "node:crypto";

const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"; // no 0/O/1/I

/** Human-friendly case reference, e.g. LI-MX-2026-7KQ3XP. Uniqueness enforced by the DB. */
export function caseReference(marketCode: string, now = new Date()) {
  let s = "";
  for (let i = 0; i < 6; i++) s += ALPHABET[randomInt(ALPHABET.length)];
  return `LI-${marketCode}-${now.getUTCFullYear()}-${s}`;
}
