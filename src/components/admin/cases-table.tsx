import { StageStatusBadge } from "@/components/workflow/status";
import { sampleAdminCases } from "@/lib/sample-data";
import { formatDate } from "@/lib/utils";

export function CasesTable({ rows = sampleAdminCases }: { rows?: typeof sampleAdminCases }) {
  return (
    <div className="overflow-x-auto rounded-[var(--radius-lg)] border border-line bg-white shadow-soft">
      <table className="w-full min-w-[860px] text-left text-[13.5px]">
        <thead className="border-b border-line-2 bg-mist-2 text-[12px] text-slate">
          <tr>
            {["Case", "Company", "Structure", "Current stage", "Status", "Manager", "Provider", "Updated"].map((h) => <th key={h} className="px-4 py-2.5 font-medium">{h}</th>)}
          </tr>
        </thead>
        <tbody className="divide-y divide-line-2">
          {rows.map((c) => (
            <tr key={c.ref} className="transition-colors hover:bg-mist-2">
              <td className="px-4 py-3 font-mono text-[12px]">{c.ref.replace("LI-MX-SAMPLE-", "MX-")}</td>
              <td className="px-4 py-3"><p className="font-medium">{c.company}</p><p className="text-[12px] text-slate">{c.customer}</p></td>
              <td className="px-4 py-3 text-slate">{c.entity}</td>
              <td className="px-4 py-3">{c.stage}</td>
              <td className="px-4 py-3"><StageStatusBadge status={c.status} audience="staff" /></td>
              <td className="px-4 py-3 text-slate">{c.manager}</td>
              <td className="px-4 py-3 text-slate">{c.provider}</td>
              <td className="px-4 py-3 text-slate">{formatDate(c.updated)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
