"use client";

import { ChartLine, Download, FileSpreadsheet, Tags, type LucideIcon } from "lucide-react";
import { useDashboard } from "@/context/dashboard-context";
import { RANGE_OPTIONS } from "@/lib/analytics";
import { formatRange } from "@/lib/date";
import { categoriesToCsv, downloadCsv, ordersToCsv, seriesToCsv } from "@/lib/export";
import { formatCurrency, formatNumber } from "@/lib/format";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FilterBar } from "@/components/dashboard/filter-bar";

interface ReportDefinition {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  rows: number;
  build: () => string;
}

export function ReportsView() {
  const { analytics, filteredOrders, filters, notify } = useDashboard();
  if (!analytics) return null;

  const suffix = `${analytics.range.start}_${analytics.range.end}`;
  const reports: ReportDefinition[] = [
    {
      id: "transactions",
      title: "Transactions",
      description: "Every order in the current selection with customer, product, amount and status.",
      icon: FileSpreadsheet,
      rows: filteredOrders.length,
      build: () => ordersToCsv(filteredOrders),
    },
    {
      id: "categories",
      title: "Category performance",
      description: "Net revenue, order volume, revenue share and average order value per category.",
      icon: Tags,
      rows: analytics.categories.length,
      build: () => categoriesToCsv(analytics.categories),
    },
    {
      id: "timeseries",
      title: `Revenue & customers (${{ day: "daily", week: "weekly", month: "monthly" }[analytics.granularity]})`,
      description: "Revenue, orders, active and new customers per period — ready for BI tools.",
      icon: ChartLine,
      rows: analytics.series.length,
      build: () => seriesToCsv(analytics.series),
    },
  ];

  const download = (report: ReportDefinition) => {
    const filename = `insightforge-${report.id}-${suffix}.csv`;
    downloadCsv(filename, report.build());
    notify("Report downloaded", `${report.title} (${report.rows.toLocaleString()} rows) saved as ${filename}.`, "success");
  };

  const summary = [
    { label: "Period", value: formatRange(analytics.range.start, analytics.range.end) },
    { label: "Net revenue", value: formatCurrency(analytics.current.revenue) },
    { label: "Orders", value: formatNumber(analytics.current.orders) },
    { label: "Active customers", value: formatNumber(analytics.current.activeCustomers) },
  ];

  return (
    <div className="space-y-6">
      <FilterBar />
      <Card className="p-5">
        <p className="text-sm font-semibold">Report scope</p>
        <p className="mt-0.5 text-xs text-muted">
          Exports reflect the active filters: {RANGE_OPTIONS.find((o) => o.value === filters.range)?.label}
          {filters.category !== "all" && ` · ${filters.category}`}
          {filters.search && ` · search “${filters.search}”`}
        </p>
        <dl className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {summary.map((s) => (
            <div key={s.label}>
              <dt className="text-xs text-muted">{s.label}</dt>
              <dd className="mt-0.5 text-sm font-semibold tabular">{s.value}</dd>
            </div>
          ))}
        </dl>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {reports.map((r) => (
          <Card key={r.id} className="flex flex-col p-5">
            <span className="flex size-9 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
              <r.icon className="size-4" />
            </span>
            <p className="mt-4 text-sm font-semibold">{r.title}</p>
            <p className="mt-1 flex-1 text-xs leading-relaxed text-muted">{r.description}</p>
            <div className="mt-5 flex items-center justify-between">
              <span className="text-xs text-muted tabular">{r.rows.toLocaleString()} rows · CSV</span>
              <Button size="sm" variant="primary" onClick={() => download(r)} disabled={r.rows === 0}>
                <Download />
                Download
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
