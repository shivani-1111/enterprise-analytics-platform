"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FlaskConical, LoaderCircle } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { AuthError, SIGNUP_ROUTE, sanitizeRedirect, type DemoCredential } from "@/services/auth";
import { hasErrors, validateLogin } from "@/lib/validation";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { PasswordField } from "@/components/ui/password-field";
import { FullPageLoader } from "@/components/auth/full-page-loader";
import { AuthLayout, AuthSwitch, authLinkClass } from "./auth-layout";
import { NoticeBanner, type Notice } from "./notice-banner";

export function LoginView({ next, signedOut }: { next: string | null; signedOut: boolean }) {
  const { status, signIn, isDemo, demoCredentials, requestPasswordReset } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [touched, setTouched] = useState({ email: false, password: false });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<Notice>(
    signedOut
      ? { tone: "success", text: "You’ve been signed out. See you soon." }
      : next
        ? { tone: "info", text: "Please sign in to continue." }
        : null,
  );

  // Already signed in (or just signed in): leave the login page.
  useEffect(() => {
    if (status === "authenticated") router.replace(sanitizeRedirect(next));
  }, [status, next, router]);

  const errors = validateLogin({ email, password });
  const visibleError = (field: "email" | "password") => (touched[field] || submitted ? errors[field] : undefined);
  const signupHref = next ? `${SIGNUP_ROUTE}?next=${encodeURIComponent(next)}` : SIGNUP_ROUTE;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
    if (hasErrors(errors)) return;
    setSubmitting(true);
    setNotice(null);
    try {
      await signIn({ email, password, remember });
    } catch (error) {
      setSubmitting(false);
      setNotice({
        tone: "error",
        text: error instanceof AuthError ? error.message : "Something went wrong. Please try again.",
      });
    }
  };

  const handleForgotPassword = async () => {
    const { supported } = await requestPasswordReset(email);
    setNotice(
      supported
        ? { tone: "success", text: "If that email has an account, a reset link is on its way." }
        : { tone: "info", text: "Password reset isn’t available in the demo environment. Use one of the demo accounts below." },
    );
  };

  const fillDemo = (credential: DemoCredential) => {
    setEmail(credential.email);
    setPassword(credential.password);
    setTouched({ email: false, password: false });
    setSubmitted(false);
    setNotice(null);
  };

  if (status === "authenticated") return <FullPageLoader label="Opening your dashboard…" />;

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to your analytics workspace.">
      {notice && <NoticeBanner notice={notice} />}

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <TextField
          label="Email address"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="you@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onBlur={() => setTouched((t) => ({ ...t, email: true }))}
          error={visibleError("email")}
          disabled={submitting}
          autoFocus
        />
        <PasswordField
          label="Password"
          name="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onBlur={() => setTouched((t) => ({ ...t, password: true }))}
          error={visibleError("password")}
          disabled={submitting}
          labelAction={
            <button type="button" onClick={handleForgotPassword} className="text-xs font-medium text-brand-700 hover:underline">
              Forgot password?
            </button>
          }
        />

        <label className="flex w-fit cursor-pointer items-center gap-2 text-sm text-ink select-none">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            disabled={submitting}
            className="size-4 rounded border-gray-300 accent-brand-600"
          />
          Remember me for 30 days
        </label>

        <Button type="submit" variant="primary" className="h-10 w-full" disabled={submitting}>
          {submitting ? (
            <>
              <LoaderCircle className="animate-spin" />
              Signing in…
            </>
          ) : (
            "Sign in"
          )}
        </Button>
      </form>

      <AuthSwitch prompt="Don’t have an account?">
        <Link href={signupHref} className={authLinkClass}>
          Sign up
        </Link>
      </AuthSwitch>

      {isDemo && demoCredentials.length > 0 && (
        <section className="mt-8 rounded-xl border border-dashed border-brand-200 bg-brand-50/50 p-4" aria-label="Demo accounts">
          <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-brand-800 uppercase">
            <FlaskConical className="size-3.5" />
            Demo accounts
          </p>
          <p className="mt-1 text-xs text-muted">Portfolio demo: these accounts can only reach locally generated sample data.</p>
          <ul className="mt-3 space-y-2">
            {demoCredentials.map((c) => (
              <li key={c.email} className="flex items-center justify-between gap-3 rounded-lg bg-white px-3 py-2 ring-1 ring-line">
                <div className="min-w-0 text-xs">
                  <p className="font-medium text-ink">{c.label}</p>
                  <p className="mt-0.5 truncate font-mono text-muted">
                    {c.email} · {c.password}
                  </p>
                </div>
                <Button size="sm" onClick={() => fillDemo(c)} disabled={submitting}>
                  Use
                </Button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </AuthLayout>
  );
}
