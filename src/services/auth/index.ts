import type { AuthService } from "./types";
import { demoAuthProvider } from "./demo/demo-auth-provider";

export * from "./types";
export {
  SESSION_COOKIE,
  HOME_ROUTE,
  LOGIN_ROUTE,
  SIGNUP_ROUTE,
  DEFAULT_AUTHENTICATED_ROUTE,
  sanitizeRedirect,
} from "./constants";

/**
 * The single place that chooses an auth implementation. To go to production, add e.g.
 * `nextAuthProvider` (Auth.js) or `apiAuthProvider` (JWT backend) implementing AuthService and
 * return it here. No UI component needs to change.
 */
export const authService: AuthService = demoAuthProvider;
