import { ChartLine, FileDown, Filter, ShieldCheck, Sparkles, Upload } from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";
import { AuthCtas } from "./auth-ctas";
import { DashboardPreview } from "./dashboard-preview";

const FEATURES = [
  { icon: ChartLine, title: "KPIs that explain themselves", text: "Revenue, orders, customers and conversion, each compared with the previous period." },
  { icon: Filter, title: "One filter, every view", text: "Date range, category and search update KPIs, charts, tables and insights together." },
  { icon: Upload, title: "Import your own CSV", text: "Column mapping, row-level validation and a preview before anything changes." },
  { icon: Sparkles, title: "Automated insights", text: "Plain-language findings generated from your numbers. Nothing invented." },
  { icon: FileDown, title: "Exports for your team", text: "Download transactions, category performance and time series as CSV." },
  { icon: ShieldCheck, title: "Built to extend", text: "A pluggable auth and insights architecture, ready for production providers and LLMs." },
];

export function LandingPage() {
  return (
    <div className="min-h-screen bg-canvas">
      <header className="sticky top-0 z-30 border-b border-line/70 bg-white/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-marketing items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <BrandLogo />
          <nav className="hidden items-center gap-1 text-sm md:flex" aria-label="Primary">
            <a href="#preview" className="rounded-lg px-3 py-2 text-muted transition-colors hover:bg-gray-100 hover:text-ink">
              Product
            </a>
            <a href="#features" className="rounded-lg px-3 py-2 text-muted transition-colors hover:bg-gray-100 hover:text-ink">
              Features
            </a>
          </nav>
          <AuthCtas />
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-[520px] opacity-[0.5]"
            style={{
              backgroundImage:
                "linear-gradient(to right, #E3E8E7 1px, transparent 1px), linear-gradient(to bottom, #E3E8E7 1px, transparent 1px)",
              backgroundSize: "48px 48px",
              maskImage: "radial-gradient(ellipse at top, black 30%, transparent 70%)",
            }}
          />
          <div className="relative mx-auto max-w-3xl px-4 pt-20 pb-14 text-center sm:px-6 sm:pt-24">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white px-3 py-1 text-xs font-medium text-brand-700 shadow-sm">
              <span className="size-1.5 rounded-full bg-brand-500" />
              Enterprise analytics, without the setup
            </span>
            <h1 className="mt-6 text-4xl leading-[1.1] font-semibold tracking-tight text-ink sm:text-5xl">
              Turn your business data into actionable insights.
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-muted">
              Explore your business performance, uncover trends, and make smarter decisions with InsightForge.
            </p>
            <AuthCtas size="lg" className="mt-8 justify-center" />
            <p className="mt-4 text-xs text-muted">Free demo workspace · Sample data included · No credit card</p>
          </div>
        </section>

        <section id="preview" className="mx-auto max-w-marketing scroll-mt-20 px-4 pb-20 sm:px-6 lg:px-8" aria-label="Dashboard preview">
          <DashboardPreview />
        </section>

        <section id="features" className="scroll-mt-20 border-t border-line bg-white py-20">
          <div className="mx-auto max-w-marketing px-4 sm:px-6 lg:px-8">
            <div className="max-w-xl">
              <p className="text-sm font-semibold text-brand-700">Features</p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Everything you need to understand performance</h2>
            </div>
            <div className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map(({ icon: Icon, title, text }) => (
                <div key={title}>
                  <span className="flex size-10 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                    <Icon className="size-5" />
                  </span>
                  <p className="mt-4 text-sm font-semibold text-ink">{title}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-marketing px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-brand-800 px-8 py-10 text-white sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-semibold tracking-tight">Ready to explore your data?</h2>
              <p className="mt-1 text-sm text-brand-100/80">Create a free workspace in seconds, or sign in with a demo account.</p>
            </div>
            <AuthCtas size="lg" />
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-marketing flex-col items-start justify-between gap-4 px-4 py-8 text-xs text-muted sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <BrandLogo />
          <p>© 2026 InsightForge · Portfolio demo · Data stays in your browser</p>
        </div>
      </footer>
    </div>
  );
}
