import { z } from "zod";

export const emailSchema = z.string().trim().toLowerCase().email("Enter a valid email address").max(254);

export const passwordSchema = z
  .string()
  .min(10, "Use at least 10 characters")
  .max(128, "Use at most 128 characters")
  .refine((v) => /[a-zA-Z]/.test(v) && /\d/.test(v), "Include letters and numbers");

export const signUpSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(120),
  email: emailSchema,
  password: passwordSchema,
  terms: z.literal("on", { message: "You must accept the Terms and Privacy Policy" }),
});

export const signInSchema = z.object({ email: emailSchema, password: z.string().min(1, "Enter your password").max(128) });

export const forgotPasswordSchema = z.object({ email: emailSchema });

export const resetPasswordSchema = z
  .object({ token: z.string().min(20), password: passwordSchema, confirm: z.string() })
  .refine((v) => v.password === v.confirm, { message: "Passwords don’t match", path: ["confirm"] });

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(120),
  email: emailSchema,
  company: z.string().trim().max(160).optional().or(z.literal("")),
  country: z.string().trim().max(80).optional().or(z.literal("")),
  topic: z.enum(["incorporation", "banking", "compliance", "partnership", "other"]),
  message: z.string().trim().min(20, "Tell us a bit more (at least 20 characters)").max(4000),
  website: z.string().max(0).optional(), // honeypot
});

export type FieldErrors = Record<string, string | undefined>;

export function toFieldErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const k = String(issue.path[0] ?? "form");
    if (!out[k]) out[k] = issue.message;
  }
  return out;
}
