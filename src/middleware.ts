import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Demo auth gate for the credit-officer console.
 *
 * Public: the landing page (/) and the login page (/login).
 * Protected: everything else (/dashboard, /apply, /msme/*) — an unauthenticated
 * visit is redirected to /login. Visiting /login while already signed in bounces
 * to the console. Server-side, so protected pages never flash before the redirect.
 * (Workspace CLAUDE.md: demo login is fine.)
 */
const PUBLIC_PATHS = new Set(["/", "/login"]);

export function middleware(req: NextRequest) {
  const authed = req.cookies.get("hs_auth")?.value === "1";
  const { pathname } = req.nextUrl;
  const isPublic = PUBLIC_PATHS.has(pathname);

  if (!authed && !isPublic) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }
  if (authed && pathname === "/login") {
    const url = req.nextUrl.clone();
    url.pathname = "/dashboard";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
