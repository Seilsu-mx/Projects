import type { Metadata } from "next";
import { Check, Minus } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { ROLES, can, permissionsFor, roleLabels, type Permission, type Role } from "@/lib/auth/rbac";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { RoleForm } from "@/components/admin/team-forms";
import { listStaff } from "@/server/admin/queries";
import { formatDate } from "@/lib/utils";
import { requireStaff } from "@/server/guards";

export const metadata: Metadata = { title: "Team & roles" };

const perms: Permission[] = ["admin:access", "customers:read", "customers:write", "cases:read", "cases:write", "cases:read_assigned", "documents:review", "documents:read_sensitive", "providers:manage", "providers:verify", "pricing:manage", "payments:read", "payments:refund", "support:respond", "users:manage_roles", "self:read", "self:write"];

export default async function TeamPage() {
  const user = await requireStaff();
  const staff = await listStaff();
  return (
    <div className="space-y-6">
      <PageHeader title="Team & roles" description="Staff accounts and what each role can do. Permissions are enforced server-side in every loader and action." />
      <Card>
        <CardHeader><CardTitle>Staff</CardTitle><span className="text-[12px] text-slate">{staff.length}</span></CardHeader>
        <ul className="divide-y divide-line-2">
          {staff.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center gap-3 px-5 py-3 text-[13.5px]">
              <span className="grid size-8 place-items-center rounded-full bg-mist text-[12px] font-semibold">{(s.name ?? s.email).slice(0, 1).toUpperCase()}</span>
              <div className="min-w-0 flex-1"><p className="font-medium">{s.name ?? s.email}{s.id === user.id && <span className="font-normal text-slate"> (you)</span>}</p><p className="text-[12px] text-slate">{s.email}</p></div>
              <span className="text-[12px] text-slate">{s.lastLoginAt ? `Last sign-in ${formatDate(s.lastLoginAt.toISOString())}` : "Never signed in"}</span>
              <span className="rounded-full border border-line px-2 py-0.5 text-[12px]">{roleLabels[s.role as Role]}</span>
            </li>
          ))}
        </ul>
        {can(user.role, "users:manage_roles") && <CardBody className="border-t border-line-2"><RoleForm /></CardBody>}
      </Card>
      <h2 className="pt-2 text-[15px] font-semibold">Permission matrix</h2>
      <div className="overflow-x-auto rounded-[var(--radius-lg)] border border-line bg-white shadow-soft">
        <table className="w-full min-w-[860px] text-[12.5px]">
          <thead className="border-b border-line-2 bg-mist-2 text-slate">
            <tr><th className="px-4 py-2.5 text-left font-medium">Permission</th>{ROLES.map((r) => <th key={r} className="px-2 py-2.5 font-medium">{roleLabels[r]}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-line-2">
            {perms.map((p) => (
              <tr key={p}>
                <td className="px-4 py-2.5 font-mono">{p}</td>
                {ROLES.map((r) => <td key={r} className="px-2 py-2.5"><span className="flex justify-center">{permissionsFor(r).includes(p) ? <Check className="size-4" /> : <Minus className="size-3.5 text-[#d4d7dc]" />}</span></td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
