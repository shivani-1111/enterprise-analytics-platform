/**
 * Provider-agnostic authentication contract. UI code depends only on these types and the
 * AuthService interface — never on a concrete provider — so the demo implementation can be
 * replaced by Auth.js, OAuth (Google/Microsoft), a JWT backend or server sessions.
 */

export type UserRole = "Admin" | "Analyst" | "Viewer";

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  jobTitle: string;
  company: string;
  /** Remote URL or data URL. Null renders an initials fallback. */
  avatarUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export type ProfileUpdate = Partial<Pick<UserProfile, "fullName" | "email" | "company" | "jobTitle" | "avatarUrl">>;

export interface Credentials {
  email: string;
  password: string;
  remember: boolean;
}

export interface SignUpInput {
  fullName: string;
  email: string;
  company: string;
  password: string;
  acceptedTerms: boolean;
}

export interface AuthSession {
  user: UserProfile;
  issuedAt: string;
  expiresAt: string;
  remember: boolean;
}

export type AuthErrorCode =
  | "invalid_credentials"
  | "email_taken"
  | "validation"
  | "session_expired"
  | "unavailable"
  | "unknown";

export class AuthError extends Error {
  constructor(
    readonly code: AuthErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "AuthError";
  }
}

export interface DemoCredential {
  label: string;
  email: string;
  password: string;
}

export interface AuthService {
  readonly id: string;
  readonly label: string;
  /** True for non-production providers; the UI labels the experience accordingly. */
  readonly isDemo: boolean;
  /** Publicly shareable demo logins. Production providers leave this undefined. */
  readonly demoCredentials?: readonly DemoCredential[];

  getSession(): Promise<AuthSession | null>;
  signIn(credentials: Credentials): Promise<AuthSession>;
  /** Creates the account and returns an authenticated session (auto sign-in). */
  signUp(input: SignUpInput): Promise<AuthSession>;
  signOut(): Promise<void>;
  updateProfile(update: ProfileUpdate): Promise<UserProfile>;
  requestPasswordReset(email: string): Promise<{ supported: boolean }>;
  /** Notifies when the session changes outside this tab (e.g. logout in another tab). */
  onExternalChange(callback: () => void): () => void;
}
