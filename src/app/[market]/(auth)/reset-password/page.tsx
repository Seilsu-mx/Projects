import type { Metadata } from "next";
import Link from "@/components/routing/link";
import { ResetPasswordForm } from "@/components/auth/auth-forms";
import { AuthHeading } from "@/components/auth/auth-heading";
import { FormAlert } from "@/components/ui/form-bits";

export const metadata: Metadata = { title: "Set a new password" };

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return (
    <>
      <AuthHeading title="Set a new password" />
      {token ? <ResetPasswordForm token={token} /> : <FormAlert>This link is missing its token. <Link href="/forgot-password" className="underline">Request a new one</Link>.</FormAlert>}
    </>
  );
}
