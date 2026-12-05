import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { integrations } from "@/lib/integrations";
import { can } from "@/lib/auth/rbac";
import { audit } from "@/server/audit";

export const runtime = "nodejs";

/**
 * Authorizes access to one document, records it in the audit log, and
 * redirects to a short-lived signed URL. Documents are never public.
 */
export async function GET(req: NextRequest, { params }: { params: Promise<{ market: string; id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.redirect(new URL(`/${(await params).market}/sign-in`, req.url));
  const { id } = await params;
  const doc = await db.document.findUnique({ where: { id }, include: { company: { include: { customer: true } } } });
  if (!doc?.storageKey) return new NextResponse("Not found", { status: 404 });

  const isOwner = doc.company?.customer.userId === session.user.id;
  const isStaffAllowed = can(session.user.role, "documents:read_sensitive") || can(session.user.role, "documents:review");
  if (!isOwner && !isStaffAllowed) return new NextResponse("Not found", { status: 404 });

  await audit({ actorId: session.user.id, action: "document.view", entityType: "Document", entityId: doc.id, metadata: { asOwner: isOwner } });
  const { url } = await integrations.storage.createDownloadUrl({ key: doc.storageKey, expiresInSeconds: 120 });
  const target = new URL(url, req.url);
  if (doc.mimeType) target.searchParams.set("type", doc.mimeType);
  return NextResponse.redirect(target, { headers: { "Cache-Control": "no-store" } });
}
