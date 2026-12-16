import type { DemoCredential, UserProfile } from "../types";

export interface DemoAccountRecord {
  profile: UserProfile;
  passwordSalt: string;
  /** SHA-256(salt:password). Plain-text passwords are never stored. */
  passwordHash: string;
  /** Original sign-in emails, so the published demo credentials keep working after an email edit. */
  aliases: string[];
}

export const DEMO_ACCOUNT_SEEDS: readonly DemoAccountRecord[] = [
  {
    profile: {
      id: "usr_demo_admin",
      fullName: "Shivani Kapoor",
      email: "demo@insightforge.app",
      role: "Admin",
      jobTitle: "Head of Analytics",
      company: "Northwind Retail",
      avatarUrl: null,
      createdAt: "2025-03-14T10:00:00.000Z",
      updatedAt: "2025-03-14T10:00:00.000Z",
    },
    passwordSalt: "if-demo-7c1e9a",
    passwordHash: "04e5e0ae10afc53f3d843bab2c3ea1055629ca7ca6c80c9de220beeded2a7d69",
    aliases: ["demo@insightforge.app"],
  },
  {
    profile: {
      id: "usr_demo_analyst",
      fullName: "Marcus Chen",
      email: "analyst@insightforge.app",
      role: "Analyst",
      jobTitle: "Senior Data Analyst",
      company: "Northwind Retail",
      avatarUrl: null,
      createdAt: "2025-09-02T10:00:00.000Z",
      updatedAt: "2025-09-02T10:00:00.000Z",
    },
    passwordSalt: "if-demo-3f84b2",
    passwordHash: "d9e24d257c81acf32470710b9eb40c5f60845b7b02c3727b1863cce6afb30aff",
    aliases: ["analyst@insightforge.app"],
  },
];

/**
 * Intentionally public portfolio logins, shown on the login page. They grant access only to
 * locally generated demo data. Never ship real credentials in client code.
 */
export const DEMO_CREDENTIALS: readonly DemoCredential[] = [
  { label: "Admin · Shivani Kapoor", email: "demo@insightforge.app", password: "Demo@2026" },
  { label: "Analyst · Marcus Chen", email: "analyst@insightforge.app", password: "Analyst@2026" },
];
