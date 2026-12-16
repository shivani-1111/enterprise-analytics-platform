"use client";

import { useDashboard } from "@/context/dashboard-context";
import { FilterBar } from "@/components/dashboard/filter-bar";
import { WelcomeHeader } from "@/components/dashboard/welcome-header";
import { KpiGrid } from "@/components/dashboard/kpi-grid";
import { TransactionsTable } from "@/components/dashboard/transactions-table";
import { InsightsPanel } from "@/features/insights/insights-panel";
import { CategorySalesCard, CustomerGrowthCard, RevenueDistributionCard, RevenueTrendCard } from "./dashboard-charts";

export function OverviewView() {
  const { filteredOrders } = useDashboard();
  return (
    <div className="space-y-6">
      <WelcomeHeader />
      <FilterBar />
      <KpiGrid />
      <div className="grid gap-4 xl:grid-cols-3">
        <RevenueTrendCard className="xl:col-span-2" />
        <InsightsPanel />
      </div>
      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
        <CategorySalesCard />
        <RevenueDistributionCard />
        <CustomerGrowthCard className="lg:col-span-2 xl:col-span-1" />
      </div>
      <TransactionsTable orders={filteredOrders} />
    </div>
  );
}
