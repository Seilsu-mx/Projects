import type { Metadata } from "next";
import Link from "@/components/routing/link";
import { redirect } from "next/navigation";
import { MailWarning } from "lucide-react";
import { Button } from "@/components/ui/button";
import { consumeVerificationToken } from "@/server/verify-email";
import { mpath } from "@/server/market";

export const metadata: Metadata = { title: "Confirm your email" };

export default async function VerifyEmailPage({ searchParams }: { searchParams: Promise<{ token?: string; email?: string }> }) {
  const { token, email } = await searchParams;
  const result = token && email ? await consumeVerificationToken(email, token) : "invalid";
  if (result === "verified") redirect(await mpath("/sign-in?verified=1"));
  return (
    <div className="text-center">
      <span className="mx-auto grid size-12 place-items-center rounded-full border border-line bg-mist"><MailWarning className="size-5" /></span>
      <h1 className="mt-6 text-[26px] font-semibold tracking-[-0.03em]">{result === "expired" ? "This link has expired" : "This link isn’t valid"}</h1>
      <p className="mt-2 text-[15px] text-slate">Sign up again with the same email and we’ll send a fresh confirmation link.</p>
      <Button asChild className="mt-8" variant="secondary"><Link href="/sign-up">Back to sign up</Link></Button>
    </div>
  );
}
