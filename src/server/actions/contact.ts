"use server";

import { db } from "@/lib/db";
import { integrations } from "@/lib/integrations";
import { clientIpHash, rateLimit } from "@/lib/rate-limit";
import { contactSchema, toFieldErrors } from "@/lib/validation/schemas";
import { siteConfig } from "@/config/site";
import type { FormState } from "./auth";

export async function contactAction(_: FormState, formData: FormData): Promise<FormState> {
  const ipHash = await clientIpHash();
  if (!rateLimit(`contact:${ipHash}`, 5, 60 * 60_000).ok) return { message: "You’ve sent several messages recently. Please try again later." };
  // Honeypot filled → silently accept without storing (bots).
  if (String(formData.get("website") ?? "") !== "") return { ok: true, message: "Thanks — your message is in." };
  const parsed = contactSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { errors: toFieldErrors(parsed.error) };
  const { website, ...data } = parsed.data;
  void website;
  await db.contactSubmission.create({ data: { ...data, company: data.company || null, country: data.country || null, ipHash } });
  await integrations.email.send({
    to: siteConfig.contact.email,
    subject: `New contact: ${data.topic} — ${data.name}`,
    text: `${data.name} <${data.email}>\n${data.company ?? ""} ${data.country ?? ""}\n\n${data.message}`,
  });
  return { ok: true, message: "Thanks — your message is in. We’ll get back to you by email." };
}
