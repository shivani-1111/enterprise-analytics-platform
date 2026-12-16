/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  DEMO AUTHENTICATION — NOT FOR PRODUCTION
 * ─────────────────────────────────────────────────────────────────────────────
 * Everything runs in the browser: accounts live in localStorage, the session lives in
 * localStorage/sessionStorage, and a JS-readable cookie marks "signed in" so middleware
 * can route. Anyone with devtools can forge a session. It exists to demonstrate the UX
 * and the provider abstraction; swap it for a server-backed AuthService in production.
 */
import { isValidEmail, validateProfile, validateSignUp } from "@/lib/validation";
import { SESSION_COOKIE } from "../constants";
import {
  AuthError,
  type AuthService,
  type AuthSession,
  type Credentials,
  type ProfileUpdate,
  type SignUpInput,
  type UserProfile,
} from "../types";
import { DEMO_ACCOUNT_SEEDS, DEMO_CREDENTIALS, type DemoAccountRecord } from "./demo-accounts";
import { hashPassword, timingSafeEqual } from "./hash";

const ACCOUNTS_KEY = "insightforge:v1:demo-accounts";
const SESSION_KEY = "insightforge:v1:demo-session";
const REMEMBER_MS = 30 * 24 * 60 * 60 * 1000;
const SESSION_MS = 12 * 60 * 60 * 1000;
/** Simulated network latency so loading states are visible — remove with a real backend. */
const DEMO_LATENCY_MS = 450;
const MAX_AVATAR_CHARS = 400_000;

interface StoredSession {
  token: string;
  userId: string;
  issuedAt: string;
  expiresAt: string;
  remember: boolean;
}

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function safeParse(raw: string | null): unknown {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
}

function isStoredSession(v: unknown): v is StoredSession {
  if (typeof v !== "object" || v === null) return false;
  const s = v as Record<string, unknown>;
  return typeof s.token === "string" && typeof s.userId === "string" && typeof s.expiresAt === "string" && typeof s.remember === "boolean";
}

function isAccountList(v: unknown): v is DemoAccountRecord[] {
  return (
    Array.isArray(v) &&
    v.every((a) => typeof a === "object" && a !== null && typeof (a as DemoAccountRecord).passwordHash === "string" && typeof (a as DemoAccountRecord).profile?.id === "string")
  );
}

// ── Account registry ────────────────────────────────────────────────────────

function loadAccounts(): DemoAccountRecord[] {
  const stored = safeParse(window.localStorage.getItem(ACCOUNTS_KEY));
  const accounts = isAccountList(stored) ? stored : [];
  // Add any seed accounts missing from storage (first visit, or seeds added later).
  for (const seed of DEMO_ACCOUNT_SEEDS) {
    if (!accounts.some((a) => a.profile.id === seed.profile.id)) accounts.push(structuredClone(seed));
  }
  return accounts;
}

function saveAccounts(accounts: DemoAccountRecord[]): void {
  try {
    window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    throw new AuthError("unavailable", "Couldn’t save your profile — browser storage is full or unavailable.");
  }
}

// ── Session storage + routing cookie ───────────────────────────────────────

function setCookie(token: string, maxAgeSeconds?: number) {
  const parts = [`${SESSION_COOKIE}=${token}`, "Path=/", "SameSite=Lax"];
  if (maxAgeSeconds !== undefined) parts.push(`Max-Age=${maxAgeSeconds}`);
  if (window.location.protocol === "https:") parts.push("Secure");
  document.cookie = parts.join("; ");
}

const clearCookie = () => setCookie("", 0);
const hasCookie = () => document.cookie.split("; ").some((c) => c.startsWith(`${SESSION_COOKIE}=`) && c.length > SESSION_COOKIE.length + 1);

function readSession(): StoredSession | null {
  const raw = window.sessionStorage.getItem(SESSION_KEY) ?? window.localStorage.getItem(SESSION_KEY);
  const parsed = safeParse(raw);
  if (!isStoredSession(parsed)) return null;
  if (new Date(parsed.expiresAt).getTime() <= Date.now()) {
    clearSession();
    return null;
  }
  return parsed;
}

function writeSession(session: StoredSession) {
  // "Remember me" → survives browser restarts; otherwise scoped to the browser session.
  const target = session.remember ? window.localStorage : window.sessionStorage;
  const other = session.remember ? window.sessionStorage : window.localStorage;
  target.setItem(SESSION_KEY, JSON.stringify(session));
  other.removeItem(SESSION_KEY);
  syncCookie(session);
}

function syncCookie(session: StoredSession) {
  const maxAge = session.remember ? Math.floor((new Date(session.expiresAt).getTime() - Date.now()) / 1000) : undefined;
  setCookie(session.token, maxAge);
}

function clearSession() {
  window.localStorage.removeItem(SESSION_KEY);
  window.sessionStorage.removeItem(SESSION_KEY);
  clearCookie();
}

function randomToken(): string {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function createStoredSession(userId: string, remember: boolean): StoredSession {
  const now = Date.now();
  return {
    token: randomToken(),
    userId,
    issuedAt: new Date(now).toISOString(),
    expiresAt: new Date(now + (remember ? REMEMBER_MS : SESSION_MS)).toISOString(),
    remember,
  };
}

const emailInUse = (accounts: DemoAccountRecord[], email: string, exceptIndex = -1) =>
  accounts.some((a, i) => i !== exceptIndex && (a.profile.email.toLowerCase() === email || a.aliases.includes(email)));

const toAuthSession = (stored: StoredSession, profile: UserProfile): AuthSession => ({
  user: profile,
  issuedAt: stored.issuedAt,
  expiresAt: stored.expiresAt,
  remember: stored.remember,
});

// ── Provider ────────────────────────────────────────────────────────────────

export const demoAuthProvider: AuthService = {
  id: "demo",
  label: "Demo authentication (browser-only)",
  isDemo: true,
  demoCredentials: DEMO_CREDENTIALS,

  async getSession() {
    const stored = readSession();
    if (!stored) {
      clearCookie();
      return null;
    }
    const account = loadAccounts().find((a) => a.profile.id === stored.userId);
    if (!account) {
      clearSession();
      return null;
    }
    // Keep the routing cookie consistent with storage so middleware and client never disagree.
    if (!hasCookie()) syncCookie(stored);
    return toAuthSession(stored, account.profile);
  },

  async signIn({ email, password, remember }: Credentials) {
    await delay(DEMO_LATENCY_MS);
    const normalized = email.trim().toLowerCase();
    if (!isValidEmail(normalized) || !password) {
      throw new AuthError("validation", "Enter a valid email and password.");
    }
    const account = loadAccounts().find(
      (a) => a.profile.email.toLowerCase() === normalized || a.aliases.includes(normalized),
    );
    // Hash even when the account doesn't exist, so response time doesn't reveal valid emails.
    const hash = await hashPassword(account?.passwordSalt ?? "if-demo-unknown", password);
    if (!account || !timingSafeEqual(hash, account.passwordHash)) {
      throw new AuthError("invalid_credentials", "Incorrect email or password.");
    }
    const stored = createStoredSession(account.profile.id, remember);
    writeSession(stored);
    return toAuthSession(stored, account.profile);
  },

  async signUp(input: SignUpInput) {
    await delay(DEMO_LATENCY_MS);
    // Same rules as the form; confirmPassword is a UI-only concern.
    const errors = validateSignUp({ ...input, confirmPassword: input.password });
    const firstError = Object.values(errors).find(Boolean);
    if (firstError) throw new AuthError("validation", firstError);

    const email = input.email.trim().toLowerCase();
    const accounts = loadAccounts();
    if (emailInUse(accounts, email)) {
      throw new AuthError("email_taken", "An account with this email already exists. Sign in instead.");
    }

    const now = new Date().toISOString();
    const passwordSalt = `if-${randomToken().slice(0, 12)}`;
    const record: DemoAccountRecord = {
      profile: {
        id: `usr_${randomToken().slice(0, 16)}`,
        fullName: input.fullName.trim().replace(/\s+/g, " "),
        email,
        // A self-serve sign-up owns its (local) workspace.
        role: "Admin",
        jobTitle: "",
        company: input.company.trim(),
        avatarUrl: null,
        createdAt: now,
        updatedAt: now,
      },
      passwordSalt,
      passwordHash: await hashPassword(passwordSalt, input.password),
      aliases: [],
    };
    accounts.push(record);
    saveAccounts(accounts);

    // New accounts are signed in immediately and remembered on this device.
    const stored = createStoredSession(record.profile.id, true);
    writeSession(stored);
    return toAuthSession(stored, record.profile);
  },

  async signOut() {
    clearSession();
  },

  async updateProfile(update: ProfileUpdate) {
    await delay(DEMO_LATENCY_MS);
    const stored = readSession();
    if (!stored) throw new AuthError("session_expired", "Your session has expired. Please sign in again.");

    const accounts = loadAccounts();
    const index = accounts.findIndex((a) => a.profile.id === stored.userId);
    if (index === -1) throw new AuthError("session_expired", "Your account could not be found. Please sign in again.");
    const current = accounts[index].profile;

    const next: UserProfile = {
      ...current,
      fullName: update.fullName?.trim() ?? current.fullName,
      email: update.email?.trim().toLowerCase() ?? current.email,
      company: update.company?.trim() ?? current.company,
      jobTitle: update.jobTitle?.trim() ?? current.jobTitle,
      avatarUrl: update.avatarUrl === undefined ? current.avatarUrl : update.avatarUrl,
      updatedAt: new Date().toISOString(),
    };

    const errors = validateProfile(next);
    const firstError = Object.values(errors).find(Boolean);
    if (firstError) throw new AuthError("validation", firstError);
    if (next.avatarUrl && next.avatarUrl.length > MAX_AVATAR_CHARS) {
      throw new AuthError("validation", "Avatar image is too large.");
    }
    if (emailInUse(accounts, next.email, index)) throw new AuthError("email_taken", "That email address is already used by another account.");

    accounts[index] = { ...accounts[index], profile: next };
    saveAccounts(accounts);
    return next;
  },

  async requestPasswordReset() {
    return { supported: false };
  },

  onExternalChange(callback) {
    const onStorage = (e: StorageEvent) => {
      if (e.key === null || e.key === SESSION_KEY || e.key === ACCOUNTS_KEY) callback();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  },
};
