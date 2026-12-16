/** Shared form validation, used by both UI and the demo auth provider (defence in depth). */

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const isValidEmail = (value: string) => EMAIL.test(value.trim());

export type FieldErrors<K extends string> = Partial<Record<K, string>>;

export function validateLogin(values: { email: string; password: string }): FieldErrors<"email" | "password"> {
  const errors: FieldErrors<"email" | "password"> = {};
  if (!values.email.trim()) errors.email = "Email is required.";
  else if (!isValidEmail(values.email)) errors.email = "Enter a valid email address.";
  if (!values.password) errors.password = "Password is required.";
  return errors;
}

export interface ProfileDraft {
  fullName: string;
  email: string;
  company: string;
  jobTitle: string;
}

export function validateProfile(draft: ProfileDraft): FieldErrors<keyof ProfileDraft> {
  const errors: FieldErrors<keyof ProfileDraft> = {};
  const name = draft.fullName.trim();
  if (name.length < 2) errors.fullName = "Enter your full name (at least 2 characters).";
  else if (name.length > 60) errors.fullName = "Name must be 60 characters or fewer.";
  if (!draft.email.trim()) errors.email = "Email is required.";
  else if (!isValidEmail(draft.email)) errors.email = "Enter a valid email address.";
  if (draft.company.trim().length > 80) errors.company = "Company must be 80 characters or fewer.";
  if (draft.jobTitle.trim().length > 60) errors.jobTitle = "Job title must be 60 characters or fewer.";
  return errors;
}

export const hasErrors = (errors: Record<string, string | undefined>) => Object.values(errors).some(Boolean);

// ── Sign-up ─────────────────────────────────────────────────────────────────

export const PASSWORD_RULES: ReadonlyArray<{ id: string; label: string; test: (password: string) => boolean }> = [
  { id: "length", label: "At least 8 characters", test: (p) => p.length >= 8 },
  { id: "case", label: "Upper- and lowercase letters", test: (p) => /[a-z]/.test(p) && /[A-Z]/.test(p) },
  { id: "number", label: "At least one number", test: (p) => /\d/.test(p) },
];

const STRENGTH_LABELS = ["Too weak", "Weak", "Fair", "Good", "Strong"] as const;

/** 0–4. Meeting every rule earns "Good"; length ≥ 12 or a symbol on top earns "Strong". */
export function passwordStrength(password: string): { score: 0 | 1 | 2 | 3 | 4; label: (typeof STRENGTH_LABELS)[number] } {
  if (!password) return { score: 0, label: STRENGTH_LABELS[0] };
  const passed = PASSWORD_RULES.filter((r) => r.test(password)).length;
  const bonus = password.length >= 12 || /[^A-Za-z0-9]/.test(password) ? 1 : 0;
  // Any input shows at least one bar; "Good" requires every rule.
  const score = (passed === PASSWORD_RULES.length ? passed + bonus : Math.max(1, Math.min(passed, 2))) as 0 | 1 | 2 | 3 | 4;
  return { score, label: STRENGTH_LABELS[score] };
}

export interface SignUpDraft {
  fullName: string;
  email: string;
  company: string;
  password: string;
  confirmPassword: string;
  acceptedTerms: boolean;
}

export function validateSignUp(draft: SignUpDraft): FieldErrors<keyof SignUpDraft> {
  const errors: FieldErrors<keyof SignUpDraft> = {};
  const { fullName, email, company } = validateProfile({ ...draft, jobTitle: "" });
  if (fullName) errors.fullName = fullName;
  if (email) errors.email = email;
  if (company) errors.company = company;
  if (!draft.password) errors.password = "Password is required.";
  else if (!PASSWORD_RULES.every((r) => r.test(draft.password))) errors.password = "Password doesn’t meet the requirements below.";
  if (!draft.confirmPassword) errors.confirmPassword = "Please confirm your password.";
  else if (draft.confirmPassword !== draft.password) errors.confirmPassword = "Passwords don’t match.";
  if (!draft.acceptedTerms) errors.acceptedTerms = "You must accept the Terms of Service and Privacy Policy.";
  return errors;
}
