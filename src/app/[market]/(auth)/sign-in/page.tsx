import type { Metadata } from "next";
import Link from "@/components/routing/link";
import { SignInForm } from "@/components/auth/auth-forms";
import { AuthHeading } from "@/components/auth/auth-heading";

export const metadata: Metadata = { title: "Sign in" };

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ callbackUrl?: string; reset?: string; verified?: string; expired?: string }> }) {
  const sp = await searchParams;
  const notice = sp.reset ? "Password updated. Sign in with your new password." : sp.verified ? "Email confirmed. You can sign in now." : sp.expired ? "Your session ended. Please sign in again." : undefined;
  return (
    <>
      <AuthHeading title="Welcome back" description={<>New to LAND IT.? <Link href="/sign-up" className="font-medium text-ink underline-offset-4 hover:underline">Create an account</Link></>} />
      <SignInForm callbackUrl={sp.callbackUrl} notice={notice} />
    </>
  );
}
