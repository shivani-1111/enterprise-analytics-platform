import { ALL_CATEGORIES } from "@/types";
import { DEMO_DATASET } from "@/data/demo-data";
import { computeAnalytics, scopeOrders } from "@/lib/analytics";
import { formatChange, formatCompactCurrency, formatMetric, formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils";

const W = 600;
const H = 180;

/**
 * Server component: figures are computed from the real demo dataset at build time
 * (last 12 months), so the marketing preview never shows invented numbers and ships no JS.
 */
export function DashboardPreview() {
  const filters = { range: "12m" as const, category: ALL_CATEGORIES, search: "" };
  const scope = scopeOrders(DEMO_DATASET, filters);
  if (!scope) return null;
  const analytics = computeAnalytics(scope, DEMO_DATASET.traffic, filters);

  // Average daily revenue per month, so the partial current month doesn't look like a crash.
  const daily = analytics.series.map((p) => p.revenue / p.days);
  const max = Math.max(...daily) * 1.1;
  const points = daily.map((v, i) => [(i / (daily.length - 1)) * W, H - (v / max) * H] as const);
  const line = points.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const categories = analytics.categories.slice(0, 5);

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-[0_30px_80px_-30px_rgb(16_24_22/0.35)]">
      <div className="flex items-center gap-2 border-b border-line bg-canvas px-4 py-3">
        <span className="size-2.5 rounded-full bg-gray-300" />
        <span className="size-2.5 rounded-full bg-gray-300" />
        <span className="size-2.5 rounded-full bg-gray-300" />
        <span className="ml-3 truncate text-xs text-muted">InsightForge · Overview · Last 12 months · Northwind Retail (demo)</span>
      </div>
      <div className="grid gap-4 p-4 sm:p-6">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {analytics.kpis.map((kpi) => (
            <div key={kpi.key} className="rounded-xl border border-line p-3.5">
              <p className="text-xs font-medium text-muted">{kpi.label}</p>
              <p className="mt-1.5 text-lg font-semibold tracking-tight text-ink tabular">
                {kpi.value === null ? "—" : formatMetric(kpi.value, kpi.format)}
              </p>
              {kpi.changePct !== null && (
                <span
                  className={cn(
                    "mt-1 inline-block rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular",
                    kpi.changePct >= 0 ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700",
                  )}
                >
                  {formatChange(kpi.changePct)} vs prior year
                </span>
              )}
            </div>
          ))}
        </div>

        <div className="grid gap-4 lg:grid-cols-5">
          <div className="rounded-xl border border-line p-4 lg:col-span-3">
            <p className="text-sm font-semibold text-ink">Revenue trend</p>
            <p className="text-xs text-muted">Average daily revenue by month</p>
            <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="mt-4 h-40 w-full" role="img" aria-label="Revenue trend over the last 12 months">
              <defs>
                <linearGradient id="landing-revenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#176B55" stopOpacity={0.2} />
                  <stop offset="100%" stopColor="#176B55" stopOpacity={0} />
                </linearGradient>
              </defs>
              {[0.25, 0.5, 0.75].map((f) => (
                <line key={f} x1={0} x2={W} y1={H * f} y2={H * f} stroke="#E9EEED" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
              ))}
              <path d={`${line} L${W},${H} L0,${H} Z`} fill="url(#landing-revenue)" />
              <path d={line} fill="none" stroke="#176B55" strokeWidth={2.5} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
            </svg>
            <div className="mt-2 flex justify-between text-[11px] text-muted">
              <span>{analytics.series[0]?.label}</span>
              <span>{analytics.series.at(-1)?.label}</span>
            </div>
          </div>

          <div className="rounded-xl border border-line p-4 lg:col-span-2">
            <p className="text-sm font-semibold text-ink">Sales by category</p>
            <p className="text-xs text-muted">Share of net revenue</p>
            <ul className="mt-4 space-y-3">
              {categories.map((c) => (
                <li key={c.category}>
                  <div className="flex justify-between text-xs">
                    <span className="text-ink">{c.category}</span>
                    <span className="text-muted tabular">
                      {formatCompactCurrency(c.revenue)} · {formatPercent(c.share)}
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-gray-100">
                    <div className="h-full rounded-full bg-brand-600" style={{ width: `${(c.share / categories[0].share) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
