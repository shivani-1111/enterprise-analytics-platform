"use client";

import { useDashboard } from "@/context/dashboard-context";
import { KpiCard } from "./kpi-card";

export function KpiGrid() {
  const { analytics } = useDashboard();
  if (!analytics) return null;
  const comparisonLabel = analytics.previousRange ? `prior ${analytics.rangeDays} days` : null;
  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Key metrics">
      {analytics.kpis.map((kpi) => (
        <KpiCard key={kpi.key} kpi={kpi} comparisonLabel={comparisonLabel} />
      ))}
    </section>
  );
}
