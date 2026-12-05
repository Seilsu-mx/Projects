import type { Metadata } from "next";
import Link from "@/components/routing/link";
import { SignUpForm } from "@/components/auth/auth-forms";
import { AuthHeading } from "@/components/auth/auth-heading";

export const metadata: Metadata = { title: "Create your account" };

export default async function SignUpPage({ searchParams }: { searchParams: Promise<{ package?: string }> }) {
  const { package: pkg } = await searchParams;
  return (
    <>
      <AuthHeading title="Start your company" description={<>Already have an account? <Link href="/sign-in" className="font-medium text-ink underline-offset-4 hover:underline">Sign in</Link></>} />
      <SignUpForm pkg={pkg} />
    </>
  );
}
