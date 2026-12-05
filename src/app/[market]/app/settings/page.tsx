import type { Metadata } from "next";
import { LogOut } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { PasswordForm, ProfileForm } from "@/components/app/settings-forms";
import { signOutEverywhereAction } from "@/server/actions/settings";
import { requireUser } from "@/server/guards";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const user = await requireUser();
  return (
    <div className="space-y-8">
      <PageHeader title="Settings" description="Your profile, password and sessions." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card><CardHeader><CardTitle>Profile</CardTitle></CardHeader><CardBody><ProfileForm name={user.name ?? ""} email={user.email ?? ""} /></CardBody></Card>
        <Card><CardHeader><CardTitle>Password</CardTitle></CardHeader><CardBody><PasswordForm /></CardBody></Card>
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Sessions</CardTitle></CardHeader>
          <CardBody className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[14px] text-slate">Signed in on a shared or lost device? Sign out of every session at once.</p>
            <form action={signOutEverywhereAction}><Button variant="secondary" size="sm"><LogOut /> Sign out everywhere</Button></form>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
