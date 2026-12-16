"use client";

import { useDashboard } from "@/context/dashboard-context";
import { pctChange } from "@/lib/analytics";
import { formatChange, formatCurrency, formatCurrencyPrecise, formatNumber, formatPercent } from "@/lib/format";
import { Card, CardHeader } from "@/components/ui/card";
import { FilterBar } from "@/components/dashboard/filter-bar";
import { KpiGrid } from "@/components/dashboard/kpi-grid";
import { colorForIndex } from "@/components/charts/chart-theme";
import { cn } from "@/lib/utils";
import { CategorySalesCard, CustomerGrowthCard, RevenueDistributionCard, RevenueTrendCard } from "./dashboard-charts";

function CategoryPerformanceTable() {
  const { analytics } = useDashboard();
  if (!analytics) return null;
  const previous = new Map(analytics.previousCategories.map((c) => [c.category, c.revenue]));

  return (
    <Card>
      <CardHeader title="Category performance" description="Net revenue, volume and order value by category" />
      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-y border-line bg-canvas/60 text-left text-xs text-muted">
              <th className="px-5 py-2.5 font-medium">Category</th>
              <th className="px-5 py-2.5 text-right font-medium">Revenue</th>
              <th className="px-5 py-2.5 text-right font-medium">vs prior</th>
              <th className="hidden px-5 py-2.5 text-right font-medium sm:table-cell">Orders</th>
              <th className="hidden px-5 py-2.5 text-right font-medium md:table-cell">Avg. order</th>
              <th className="px-5 py-2.5 font-medium">Share</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {analytics.categories.map((c, i) => {
              const change = pctChange(c.revenue, previous.get(c.category));
              return (
                <tr key={c.category}>
                  <td className="px-5 py-3 font-medium whitespace-nowrap">
                    <span className="mr-2 inline-block size-2 rounded-sm align-middle" style={{ backgroundColor: colorForIndex(i) }} />
                    {c.category}
                  </td>
                  <td className="px-5 py-3 text-right tabular">{formatCurrency(c.revenue)}</td>
                  <td
                    className={cn(
                      "px-5 py-3 text-right text-xs font-semibold tabular",
                      change === null ? "text-muted" : change >= 0 ? "text-emerald-700" : "text-red-700",
                    )}
                  >
                    {change === null ? "—" : formatChange(change)}
                  </td>
                  <td className="hidden px-5 py-3 text-right text-muted tabular sm:table-cell">{formatNumber(c.orders)}</td>
                  <td className="hidden px-5 py-3 text-right text-muted tabular md:table-cell">{formatCurrencyPrecise(c.averageOrderValue)}</td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-20 overflow-hidden rounded-full bg-gray-100 sm:w-28">
                        <div className="h-full rounded-full bg-brand-600" style={{ width: `${c.share}%` }} />
                      </div>
                      <span className="text-xs text-muted tabular">{formatPercent(c.share)}</span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

export function AnalyticsView() {
  return (
    <div className="space-y-6">
      <FilterBar />
      <KpiGrid />
      <RevenueTrendCard height={320} />
      <div className="grid gap-4 lg:grid-cols-2">
        <CategorySalesCard height={300} />
        <RevenueDistributionCard height={300} />
      </div>
      <CustomerGrowthCard height={300} />
      <CategoryPerformanceTable />
    </div>
  );
}
