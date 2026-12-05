import Link from "@/components/routing/link";
import { StageStatusBadge } from "@/components/workflow/status";
import { Badge } from "@/components/ui/badge";
import type { CaseRow } from "@/server/admin/queries";
import { formatDate } from "@/lib/utils";

export function caseCompanyName(c: { company: { approvedName: string | null; namePreferences: string[] } }) {
  return c.company.approvedName ?? c.company.namePreferences[0] ?? "Unnamed company";
}

export function CaseStatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; tone: "accent" | "warning" | "success" | "muted" }> = {
    OPEN: { label: "Open", tone: "accent" },
    ON_HOLD: { label: "On hold", tone: "warning" },
    COMPLETED: { label: "Completed", tone: "success" },
    CANCELLED: { label: "Cancelled", tone: "muted" },
  };
  const s = map[status] ?? { label: status, tone: "muted" as const };
  return <Badge tone={s.tone} dot>{s.label}</Badge>;
}

export function CasesTable({ rows, empty = "No cases yet." }: { rows: CaseRow[]; empty?: string }) {
  if (!rows.length) {
    return <div className="rounded-[var(--radius-lg)] border border-dashed border-[#d9dce1] bg-mist-2 px-6 py-12 text-center text-[13.5px] text-slate">{empty}</div>;
  }
  return (
    <div className="overflow-x-auto rounded-[var(--radius-lg)] border border-line bg-white shadow-soft">
      <table className="w-full min-w-[900px] text-left text-[13.5px]">
        <thead className="border-b border-line-2 bg-mist-2 text-[12px] text-slate">
          <tr>
            {["Case", "Company", "Current stage", "Status", "Manager", "Provider", "Needs", "Opened"].map((h, i) => <th key={i} className="px-4 py-2.5 font-medium">{h}</th>)}
          </tr>
        </thead>
        <tbody className="divide-y divide-line-2">
          {rows.map((c) => (
            <tr key={c.id} className="group transition-colors hover:bg-mist-2">
              <td className="px-4 py-3 font-mono text-[12px]">
                <Link href={`/admin/cases/${c.id}`} className="underline-offset-2 group-hover:underline">{c.reference}</Link>
              </td>
              <td className="px-4 py-3">
                <Link href={`/admin/cases/${c.id}`} className="block">
                  <p className="font-medium">{caseCompanyName(c)}</p>
                  <p className="text-[12px] text-slate">{c.company.customer.legalName ?? c.company.customer.user.name ?? c.company.customer.user.email}</p>
                </Link>
              </td>
              <td className="px-4 py-3"><p>{c.currentStageTitle}</p><div className="mt-1"><StageStatusBadge status={c.currentStageStatus} audience="staff" /></div></td>
              <td className="px-4 py-3"><CaseStatusBadge status={c.status} /></td>
              <td className="px-4 py-3 text-slate">{c.caseManager?.name ?? c.caseManager?.email ?? <span className="text-amber-700">Unassigned</span>}</td>
              <td className="px-4 py-3 text-slate">{c.assignments.map((a) => a.provider.name).join(", ") || "—"}</td>
              <td className="px-4 py-3">
                {c.attention.length ? <ul className="space-y-0.5 text-[12px] text-amber-800">{c.attention.map((a) => <li key={a}>{a}</li>)}</ul> : <span className="text-slate">—</span>}
              </td>
              <td className="px-4 py-3 text-slate">{formatDate(c.openedAt.toISOString())}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
