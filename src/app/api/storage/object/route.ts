import { NextResponse, type NextRequest } from "next/server";
import { getObject, verifySignature } from "@/lib/integrations/local-storage";

export const runtime = "nodejs";

/** Serves MOCK storage objects only via a valid, unexpired signature. */
export async function GET(req: NextRequest) {
  const key = req.nextUrl.searchParams.get("key") ?? "";
  const exp = Number(req.nextUrl.searchParams.get("exp"));
  const sig = req.nextUrl.searchParams.get("sig") ?? "";
  if (!key || !verifySignature(key, exp, sig)) return new NextResponse("Link expired or invalid", { status: 403 });
  try {
    const body = await getObject(key);
    const type = req.nextUrl.searchParams.get("type") ?? "application/octet-stream";
    return new NextResponse(new Uint8Array(body), {
      headers: {
        "Content-Type": ["application/pdf", "image/png", "image/jpeg"].includes(type) ? type : "application/octet-stream",
        "Content-Disposition": "inline",
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox",
      },
    });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}
