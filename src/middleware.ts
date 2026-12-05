import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/auth.config";
import { isStaff, type Role } from "@/lib/auth/rbac";
import { DEFAULT_MARKET_SLUG, MARKET_HEADER, splitMarket } from "@/lib/routes";

const { auth } = NextAuth(authConfig);

/**
 * Market routing (ADR-014) + coarse route protection.
 *  - "/" → "/mx" (temporary: the root may become a market chooser later).
 *  - Any path without a market prefix ("/pricing", "/app") → "/mx/…" (permanent),
 *    so links shared before the move keep working.
 *  - "/{market}/app" needs a session; "/{market}/admin" needs a staff role.
 * Every loader and action still re-checks permissions server-side.
 */
export default auth((req) => {
  const url = req.nextUrl;
  const { slug, path } = splitMarket(url.pathname);

  if (!slug) {
    const target = url.clone();
    target.pathname = url.pathname === "/" ? `/${DEFAULT_MARKET_SLUG}` : `/${DEFAULT_MARKET_SLUG}${url.pathname}`;
    return NextResponse.redirect(target, url.pathname === "/" ? 307 : 308);
  }

  const user = req.auth?.user;
  const role = user?.role as Role | undefined;
  const to = (p: string) => NextResponse.redirect(new URL(`/${slug}${p}`, url));

  if (path === "/admin" || path.startsWith("/admin/")) {
    if (!user) return to(`/sign-in?callbackUrl=${encodeURIComponent(url.pathname + url.search)}`);
    if (!isStaff(role)) return to("/app");
  } else if (path === "/app" || path.startsWith("/app/")) {
    if (!user) return to(`/sign-in?callbackUrl=${encodeURIComponent(url.pathname + url.search)}`);
  } else if ((path === "/sign-in" || path === "/sign-up") && user && !url.searchParams.has("expired")) {
    return to(isStaff(role) ? "/admin" : "/app");
  }

  const headers = new Headers(req.headers);
  headers.set(MARKET_HEADER, slug);
  return NextResponse.next({ request: { headers } });
});

export const config = {
  // Everything except Next internals, API routes and files with an extension.
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
