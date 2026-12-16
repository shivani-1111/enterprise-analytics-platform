import { NextResponse, type NextRequest } from "next/server";
import {
  DEFAULT_AUTHENTICATED_ROUTE,
  GUEST_ONLY_ROUTES,
  LOGIN_ROUTE,
  PUBLIC_ROUTES,
  SESSION_COOKIE,
} from "@/services/auth/constants";

/**
 * Layer 1 of route protection: server-side redirects before any protected HTML is sent.
 * Layer 2 is <AuthGuard>, which validates the actual session on the client.
 *
 * With demo auth the cookie is only a presence marker. With a real provider, verify it here
 * (e.g. Auth.js `auth()` or a signed JWT check) — the routing logic stays the same.
 */
export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const hasSession = Boolean(request.cookies.get(SESSION_COOKIE)?.value);

  if (PUBLIC_ROUTES.includes(pathname)) return NextResponse.next();

  if (GUEST_ONLY_ROUTES.includes(pathname)) {
    return hasSession
      ? NextResponse.redirect(new URL(DEFAULT_AUTHENTICATED_ROUTE, request.url))
      : NextResponse.next();
  }

  if (!hasSession) {
    const loginUrl = new URL(LOGIN_ROUTE, request.url);
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  // Protected pages must not be served from the browser cache after logout.
  const response = NextResponse.next();
  response.headers.set("Cache-Control", "private, no-store, max-age=0, must-revalidate");
  return response;
}

export const config = {
  // Everything except API routes, Next internals and static files.
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.[\\w]+$).*)"],
};
