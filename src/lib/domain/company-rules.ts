/**
 * Company structure rules — pure, shared by the company builder (client) and
 * the server action that persists/submits it. Market-agnostic: all limits
 * come from the MarketDefinition. These checks only gate submission; the
 * final structure is always validated by an authorized professional.
 */
import { z } from "zod";
import type { MarketDefinition } from "@/config/markets/types";

export const holderSchema = z.object({
  id: z.string().min(1).max(64),
  kind: z.enum(["INDIVIDUAL", "CORPORATE"]),
  name: z.string().trim().max(160),
  country: z.string().trim().max(80),
  pct: z.number().min(0).max(100),
});

export const companyDraftSchema = z.object({
  entity: z.string().max(40),
  holders: z.array(holderSchema).min(1).max(20),
  capital: z.string().regex(/^\d*$/).max(15),
  currency: z.enum(["MXN", "USD"]),
  admin: z.enum(["SOLE_ADMINISTRATOR", "BOARD"]),
  legalRep: z.string().max(64),
  activity: z.string().max(2000),
  services: z.array(z.string().max(80)).max(10),
  names: z.array(z.string().trim().max(120)).max(3).default([]),
});

export type CompanyDraft = z.infer<typeof companyDraftSchema>;
export type Holder = z.infer<typeof holderSchema>;

export function isForeign(country: string, market: MarketDefinition) {
  const c = country.trim().toLowerCase();
  return c !== "" && c !== market.name.toLowerCase() && c !== market.code.toLowerCase() && c !== "méxico";
}

export function validateCompany(d: CompanyDraft, market: MarketDefinition) {
  const issues: string[] = [];
  const entity = market.entityTypes.find((e) => e.code === d.entity);
  const total = Math.round(d.holders.reduce((a, h) => a + (Number(h.pct) || 0), 0) * 100) / 100;
  const corporate = d.holders.filter((h) => h.kind === "CORPORATE");
  if (!entity) issues.push("Select a company type.");
  if (entity && d.holders.length < entity.minShareholders) issues.push(`${entity.shortName} requires at least ${entity.minShareholders} shareholders.`);
  if (entity && !entity.allowsCorporateShareholders && corporate.length) issues.push(`${entity.shortName} does not allow corporate shareholders.`);
  if (total !== 100) issues.push(`Ownership must add up to 100% (currently ${total}%).`);
  if (d.holders.some((h) => !h.name.trim())) issues.push("Name every shareholder.");
  if (d.holders.some((h) => !h.country.trim())) issues.push("Add a country for every shareholder.");
  if (!d.capital || Number(d.capital) <= 0) issues.push("Define the initial capital.");
  if (!d.legalRep) issues.push("Identify the legal representative.");
  if (d.activity.trim().length < 20) issues.push("Describe the business activity (at least 20 characters).");
  return { issues, total, entity };
}

/** Review triggers derived from the structure. Restricted activities are flagged by Legal, not guessed. */
export function reviewFlagsFor(d: CompanyDraft, market: MarketDefinition) {
  const foreign = d.holders.some((h) => isForeign(h.country, market));
  const corporate = d.holders.some((h) => h.kind === "CORPORATE");
  const flags = new Set<string>();
  if (foreign) ["rnie_registration", "apostille_required", "certified_translation"].forEach((f) => flags.add(f));
  if (corporate) ["foreign_corporate_shareholder", "beneficial_ownership"].forEach((f) => flags.add(f));
  if (d.legalRep !== "local" && foreign) flags.add("physical_attendance");
  return [...flags].filter((f) => market.reviewTriggers.some((t) => t.key === f));
}
