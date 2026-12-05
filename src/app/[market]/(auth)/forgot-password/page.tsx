import type { Metadata } from "next";
import Link from "@/components/routing/link";
import { ForgotPasswordForm } from "@/components/auth/auth-forms";
import { AuthHeading } from "@/components/auth/auth-heading";

export const metadata: Metadata = { title: "Reset password" };

export default function ForgotPasswordPage() {
  return (
    <>
      <AuthHeading title="Reset your password" description="Enter your email and we’ll send you a link to set a new password." />
      <ForgotPasswordForm />
      <p className="mt-6 text-center text-[13px] text-slate"><Link href="/sign-in" className="hover:text-ink">Back to sign in</Link></p>
    </>
  );
}
