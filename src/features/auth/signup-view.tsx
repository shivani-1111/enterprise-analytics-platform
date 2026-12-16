"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { AuthError, LOGIN_ROUTE, sanitizeRedirect } from "@/services/auth";
import { hasErrors, validateSignUp, type SignUpDraft } from "@/lib/validation";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { PasswordField } from "@/components/ui/password-field";
import { useToast } from "@/components/ui/toast";
import { FullPageLoader } from "@/components/auth/full-page-loader";
import { firstName } from "@/lib/user";
import { AuthLayout, AuthSwitch, authLinkClass } from "./auth-layout";
import { NoticeBanner, type Notice } from "./notice-banner";
import { PasswordStrength } from "./password-strength";

type Field = keyof SignUpDraft;

const EMPTY: SignUpDraft = { fullName: "", email: "", company: "", password: "", confirmPassword: "", acceptedTerms: false };

export function SignupView({ next }: { next: string | null }) {
  const { status, signUp } = useAuth();
  const { toast } = useToast();
  const router = useRouter();

  const [draft, setDraft] = useState<SignUpDraft>(EMPTY);
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);

  // Signed in (already, or by a successful sign-up): continue to the dashboard.
  useEffect(() => {
    if (status === "authenticated") router.replace(sanitizeRedirect(next));
  }, [status, next, router]);

  const errors = validateSignUp(draft);
  const visibleError = (field: Field) => (touched[field] || submitted ? errors[field] : undefined);
  const loginHref = next ? `${LOGIN_ROUTE}?next=${encodeURIComponent(next)}` : LOGIN_ROUTE;

  const bind = (field: Exclude<Field, "acceptedTerms">) => ({
    name: field,
    value: draft[field],
    onChange: (e: { target: { value: string } }) => setDraft((d) => ({ ...d, [field]: e.target.value })),
    onBlur: () => setTouched((t) => ({ ...t, [field]: true })),
    error: visibleError(field),
    disabled: submitting,
  });

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
    setNotice(null);
    if (hasErrors(errors)) return;
    setSubmitting(true);
    try {
      const user = await signUp({
        fullName: draft.fullName,
        email: draft.email,
        company: draft.company,
        password: draft.password,
        acceptedTerms: draft.acceptedTerms,
      });
      setCreated(true);
      toast({ tone: "success", title: "Account created", description: `Welcome to InsightForge, ${firstName(user.fullName)}.` });
    } catch (error) {
      setSubmitting(false);
      if (error instanceof AuthError && error.code === "email_taken") {
        setNotice({
          tone: "error",
          text: (
            <>
              An account with this email already exists.{" "}
              <Link href={loginHref} className="font-semibold underline underline-offset-2">
                Sign in instead
              </Link>
            </>
          ),
        });
      } else {
        setNotice({ tone: "error", text: error instanceof AuthError ? error.message : "Something went wrong. Please try again." });
      }
    }
  };

  if (status === "authenticated") {
    return <FullPageLoader label={created ? "Account created. Setting up your workspace…" : "Opening your dashboard…"} />;
  }

  return (
    <AuthLayout title="Create your account" subtitle="Start exploring your business insights.">
      {notice && <NoticeBanner notice={notice} />}

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <TextField label="Full name" autoComplete="name" placeholder="Jane Cooper" autoFocus {...bind("fullName")} />
        <TextField label="Email address" type="email" autoComplete="email" placeholder="you@company.com" {...bind("email")} />
        <TextField
          label="Company name"
          autoComplete="organization"
          placeholder="Acme Inc."
          labelAction={<span className="text-xs text-muted">Optional</span>}
          {...bind("company")}
        />
        <div>
          <PasswordField
            label="Password"
            autoComplete="new-password"
            placeholder="Create a password"
            aria-describedby="password-strength"
            {...bind("password")}
          />
          <PasswordStrength password={draft.password} id="password-strength" />
        </div>
        <PasswordField label="Confirm password" autoComplete="new-password" placeholder="Re-enter your password" {...bind("confirmPassword")} />

        <div>
          <label className="flex cursor-pointer items-start gap-2.5 text-sm text-ink select-none">
            <input
              type="checkbox"
              checked={draft.acceptedTerms}
              onChange={(e) => {
                setDraft((d) => ({ ...d, acceptedTerms: e.target.checked }));
                setTouched((t) => ({ ...t, acceptedTerms: true }));
              }}
              disabled={submitting}
              aria-invalid={visibleError("acceptedTerms") ? true : undefined}
              aria-describedby={visibleError("acceptedTerms") ? "terms-error" : undefined}
              className="mt-0.5 size-4 shrink-0 rounded border-gray-300 accent-brand-600"
            />
            <span>
              I agree to the <span className="font-medium">Terms of Service</span> and{" "}
              <span className="font-medium">Privacy Policy</span>.
              <span className="block text-xs text-muted">Demo workspace: your data stays in this browser.</span>
            </span>
          </label>
          {visibleError("acceptedTerms") && (
            <p id="terms-error" className="mt-1.5 text-xs text-red-600">
              {errors.acceptedTerms}
            </p>
          )}
        </div>

        <Button type="submit" variant="primary" className="h-10 w-full" disabled={submitting}>
          {submitting ? (
            <>
              <LoaderCircle className="animate-spin" />
              Creating account…
            </>
          ) : (
            "Create account"
          )}
        </Button>
      </form>

      <AuthSwitch prompt="Already have an account?">
        <Link href={loginHref} className={authLinkClass}>
          Sign in
        </Link>
      </AuthSwitch>
    </AuthLayout>
  );
}
