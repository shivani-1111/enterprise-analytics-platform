"use client";

import type { ReactNode } from "react";
import { ChartLine, ShieldCheck, Sparkles, Upload } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { BrandLogo } from "@/components/layout/brand-logo";

const FEATURES = [
  { icon: ChartLine, title: "Live KPIs and trends", text: "Revenue, orders, customers and conversion, with period-over-period comparison." },
  { icon: Upload, title: "Bring your own data", text: "Import order CSVs with validation, preview and instant dashboard updates." },
  { icon: Sparkles, title: "Automated insights", text: "Findings generated from your actual numbers. Nothing invented." },
];

/** Shared two-column shell for /login and /signup: emerald brand panel + form column. */
export function AuthLayout({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  const { isDemo } = useAuth();
  return (
    <div className="flex min-h-screen bg-canvas">
      <aside className="relative hidden w-[46%] max-w-[640px] flex-col justify-between overflow-hidden bg-brand-800 p-12 text-white lg:flex">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)",
            backgroundSize: "44px 44px",
          }}
        />
        <div aria-hidden className="pointer-events-none absolute -top-40 -right-32 size-[480px] rounded-full bg-brand-500/25 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-48 -left-24 size-[420px] rounded-full bg-brand-400/15 blur-3xl" />

        <BrandLogo tone="inverse" className="relative w-fit" />

        <div className="relative max-w-md">
          <h2 className="text-3xl leading-tight font-semibold tracking-tight">Analytics your whole team can trust.</h2>
          <p className="mt-4 text-sm leading-relaxed text-brand-100/80">
            InsightForge turns order data into clear KPIs, interactive charts and automated insights, so decisions are made
            on numbers rather than guesswork.
          </p>
          <ul className="mt-10 space-y-5">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/10 ring-1 ring-white/15">
                  <Icon className="size-4" />
                </span>
                <div>
                  <p className="text-sm font-medium">{title}</p>
                  <p className="mt-0.5 text-sm text-brand-100/70">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative flex items-center gap-2 text-xs text-brand-100/60">
          <ShieldCheck className="size-3.5" />
          {isDemo ? "Demo environment · data stays in your browser" : "Secured sign-in"}
        </p>
      </aside>

      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-[420px]">
          <BrandLogo className="mb-8 lg:hidden" />
          <h1 className="text-2xl font-semibold tracking-tight text-ink">{title}</h1>
          <p className="mt-1.5 text-sm text-muted">{subtitle}</p>
          {children}
        </div>
      </main>
    </div>
  );
}

/** "Don't have an account? Sign up" style footer link, consistent across auth pages. */
export function AuthSwitch({ prompt, children }: { prompt: string; children: ReactNode }) {
  return (
    <p className="mt-6 text-center text-sm text-muted">
      {prompt} {children}
    </p>
  );
}

export const authLinkClass =
  "font-semibold text-brand-700 underline-offset-4 hover:text-brand-800 hover:underline focus-visible:underline";
