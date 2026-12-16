/**
 * Edge-safe constants shared by middleware (server) and the client. No browser APIs here.
 */

/** Presence marker read by middleware for routing. It is NOT a security boundary in the demo. */
export const SESSION_COOKIE = "if_session";

export const HOME_ROUTE = "/";
export const LOGIN_ROUTE = "/login";
export const SIGNUP_ROUTE = "/signup";
export const DEFAULT_AUTHENTICATED_ROUTE = "/overview";

/** Visible to everyone. */
export const PUBLIC_ROUTES: readonly string[] = [HOME_ROUTE];
/** Visible only when signed out; signed-in users are sent to the dashboard. */
export const GUEST_ONLY_ROUTES: readonly string[] = [LOGIN_ROUTE, SIGNUP_ROUTE];

/** Prevents open redirects: only same-origin paths that aren't auth pages are honoured. */
export function sanitizeRedirect(next: string | null | undefined): string {
  if (
    !next ||
    !next.startsWith("/") ||
    next.startsWith("//") ||
    GUEST_ONLY_ROUTES.some((route) => next === route || next.startsWith(`${route}?`) || next.startsWith(`${route}/`))
  ) {
    return DEFAULT_AUTHENTICATED_ROUTE;
  }
  return next;
}
