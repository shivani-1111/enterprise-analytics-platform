"use client";

import { useDashboard } from "@/context/dashboard-context";
import { ALL_CATEGORIES } from "@/types";
import { ChartCard } from "@/components/charts/chart-card";
import { RevenueTrendChart } from "@/components/charts/revenue-trend-chart";
import { CategoryBarChart } from "@/components/charts/category-bar-chart";
import { RevenueDonutChart } from "@/components/charts/revenue-donut-chart";
import { CustomerGrowthChart } from "@/components/charts/customer-growth-chart";

const GRANULARITY_LABEL = { day: "daily", week: "weekly", month: "monthly" } as const;

/** Chart cards wired to the shared analytics — each reads from the same derived data. */
export function RevenueTrendCard({ className, height }: { className?: string; height?: number }) {
  const { analytics, filteredOrders } = useDashboard();
  if (!analytics) return null;
  return (
    <ChartCard
      title="Revenue trend"
      description={`Net revenue, ${GRANULARITY_LABEL[analytics.granularity]} · excludes refunds & cancellations`}
      isEmpty={filteredOrders.length === 0}
      className={className}
      height={height}
    >
      <RevenueTrendChart data={analytics.series} />
    </ChartCard>
  );
}

export function CategorySalesCard({ className, height }: { className?: string; height?: number }) {
  const { analytics, filters, setFilters } = useDashboard();
  if (!analytics) return null;
  return (
    <ChartCard
      title="Sales by category"
      description="Click a bar to filter the dashboard"
      isEmpty={analytics.categories.length === 0}
      className={className}
      height={height}
    >
      <CategoryBarChart
        data={analytics.categories}
        selected={filters.category}
        onSelect={(category) => setFilters({ category: filters.category === category ? ALL_CATEGORIES : category })}
      />
    </ChartCard>
  );
}

export function RevenueDistributionCard({ className, height }: { className?: string; height?: number }) {
  const { analytics } = useDashboard();
  if (!analytics) return null;
  return (
    <ChartCard
      title="Revenue distribution"
      description="Share of net revenue by category"
      isEmpty={analytics.current.revenue === 0}
      className={className}
      height={height}
    >
      <RevenueDonutChart data={analytics.categories} />
    </ChartCard>
  );
}

export function CustomerGrowthCard({ className, height }: { className?: string; height?: number }) {
  const { analytics } = useDashboard();
  if (!analytics) return null;
  return (
    <ChartCard
      title="Customer growth"
      description="Cumulative customers and new acquisitions per period"
      isEmpty={analytics.series.every((p) => p.totalCustomers === 0)}
      className={className}
      height={height}
    >
      <CustomerGrowthChart data={analytics.series} />
    </ChartCard>
  );
}
