import type { Metadata } from "next";
import { Check, Minus } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { ROLES, permissionsFor, roleLabels, type Permission } from "@/lib/auth/rbac";
import { requireStaff } from "@/server/guards";

export const metadata: Metadata = { title: "Team & roles" };

const perms: Permission[] = ["admin:access", "customers:read", "customers:write", "cases:read", "cases:write", "cases:read_assigned", "documents:review", "documents:read_sensitive", "providers:manage", "pricing:manage", "payments:read", "payments:refund", "support:respond", "users:manage_roles", "self:read", "self:write"];

export default async function TeamPage() {
  await requireStaff();
  return (
    <div className="space-y-6">
      <PageHeader title="Roles & permissions" description="Enforced server-side in every loader and action. This matrix is generated from src/lib/auth/rbac.ts." />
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
