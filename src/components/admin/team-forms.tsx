"use client";

import { ActionForm, Submit } from "@/components/admin/action-form";
import { Input, Select } from "@/components/ui/input";
import { Field } from "@/components/ui/label";
import { ROLES, roleLabels } from "@/lib/auth/rbac";
import { setUserRole } from "@/server/actions/admin";

export function RoleForm() {
  return (
    <ActionForm action={setUserRole} resetOnSuccess>
      <div className="grid gap-3 sm:grid-cols-[1fr_220px_auto] sm:items-end">
        <Field label="Account email" htmlFor="role-email"><Input id="role-email" name="email" type="email" required placeholder="colleague@company.com" /></Field>
        <Field label="Role" htmlFor="role-role">
          <Select id="role-role" name="role" defaultValue="OPERATIONS">{ROLES.map((r) => <option key={r} value={r}>{roleLabels[r]}</option>)}</Select>
        </Field>
        <Submit className="h-10">Set role</Submit>
      </div>
      <p className="text-[12px] text-slate">The person signs up and confirms their email first. Changing a role signs them out everywhere so it takes effect immediately.</p>
    </ActionForm>
  );
}
