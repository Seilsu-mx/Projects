import "server-only";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";

export async function audit(entry: { actorId?: string | null; action: string; entityType: string; entityId?: string; metadata?: Prisma.InputJsonValue }) {
  try {
    await db.auditLog.create({ data: { ...entry, actorId: entry.actorId ?? null } });
  } catch (e) {
    // Auditing must never take the request down, but failures must be visible.
    console.error("[audit] failed to write", entry.action, e);
  }
}
