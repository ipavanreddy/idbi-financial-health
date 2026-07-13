import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Demo auth gate. A signed-in credit officer carries an `hs_auth=1` cookie
 * (set by /login). Everything except /login requires it; visiting /login while
 * already authed bounces to the portfolio. Server-side, so protected pages never
 * flash before the redirect. (Workspace CLAUDE.md: demo login is fine.)
 */
export function middleware(req: NextRequest) {
  const authed = req.cookies.get("hs_auth")?.value === "1";
  const isLogin = req.nextUrl.pathname === "/login";

  if (!authed && !isLogin) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }
  if (authed && isLogin) {
    const url = req.nextUrl.clone();
    url.pathname = "/";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
