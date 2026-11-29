import { z } from "zod";

const s = (max = 200) => z.string().trim().max(max);

/** Draft: everything optional (save & continue). */
export const onboardingDraftSchema = z.object({
  step: z.number().int().min(0).max(5),
  data: z.record(z.string().max(40), s(2000)).refine((o) => Object.keys(o).length <= 40, "Too many fields"),
});

/** Final: required fields enforced. */
export const onboardingFinalSchema = z.object({
  legalName: s(160).min(2, "Required"),
  nationality: s(80).min(2, "Required"),
  residence: s(80).min(2, "Required"),
  dob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Required").refine((v) => {
    const d = new Date(v);
    const age = (Date.now() - d.getTime()) / (365.25 * 864e5);
    return age >= 18 && age < 120;
  }, "You must be at least 18"),
  phone: s(40).min(6, "Required"),
  address: s(300).min(5, "Required"),
  taxId: s(60).optional().default(""),
  names: s(400).min(2, "Required"),
  activity: s(2000).min(10, "Describe the activity in a sentence or two"),
  market: z.literal("Mexico", { message: "Required" }),
  entity: s(40).optional().default(""),
  shareholders: z.coerce.number().int().min(1, "At least 1").max(50),
  capital: s(80).optional().default(""),
  ownership: s(200).optional().default(""),
  timeline: s(80).optional().default(""),
});

export type OnboardingFinal = z.infer<typeof onboardingFinalSchema>;
