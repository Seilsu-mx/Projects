import { Badge } from "@/components/ui/badge";
import type { DocStatus, StageStatus } from "@/lib/domain/status";

const stageMap: Record<StageStatus, { label: string; tone: "neutral" | "muted" | "success" | "warning" | "danger" | "info" | "accent" | "dark" }> = {
  NOT_STARTED: { label: "Not started", tone: "muted" },
  PENDING: { label: "Pending", tone: "neutral" },
  IN_PROGRESS: { label: "In progress", tone: "accent" },
  UNDER_REVIEW: { label: "Under review", tone: "info" },
  WAITING_FOR_CLIENT: { label: "Waiting for you", tone: "warning" },
  WAITING_FOR_AUTHORITY: { label: "Waiting for authority", tone: "warning" },
  COMPLETED: { label: "Completed", tone: "success" },
  ON_HOLD: { label: "On hold", tone: "neutral" },
  REJECTED: { label: "Rejected", tone: "danger" },
};

const docMap: Record<DocStatus, { label: string; tone: "neutral" | "muted" | "success" | "warning" | "danger" | "info" }> = {
  PENDING: { label: "Pending", tone: "muted" },
  UPLOADED: { label: "Uploaded", tone: "neutral" },
  UNDER_REVIEW: { label: "Under review", tone: "info" },
  APPROVED: { label: "Approved", tone: "success" },
  REJECTED: { label: "Rejected", tone: "danger" },
  EXPIRED: { label: "Expired", tone: "warning" },
};

export function StageStatusBadge({ status, audience = "customer" }: { status: StageStatus; audience?: "customer" | "staff" }) {
  const s = stageMap[status];
  const label = audience === "staff" && status === "WAITING_FOR_CLIENT" ? "Waiting for client" : s.label;
  return <Badge tone={s.tone} dot>{label}</Badge>;
}

export function DocStatusBadge({ status }: { status: DocStatus }) {
  const s = docMap[status];
  return <Badge tone={s.tone} dot>{s.label}</Badge>;
}

export const stageStatusLabel = (s: StageStatus) => stageMap[s].label;
