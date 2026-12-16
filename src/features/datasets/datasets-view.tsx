"use client";

import { useMemo } from "react";
import { Database, Download, FileDown, RotateCcw } from "lucide-react";
import { ALL_CATEGORIES } from "@/types";
import { useDashboard } from "@/context/dashboard-context";
import { DEMO_DATASET } from "@/data/demo-data";
import { getDatasetBounds, matchesFilters } from "@/lib/analytics";
import { formatRange } from "@/lib/date";
import { downloadCsv, ordersToCsv } from "@/lib/export";
import { Card, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TransactionsTable } from "@/components/dashboard/transactions-table";
import { CsvUploader } from "./csv-uploader";

function downloadSample() {
  // A real slice of the demo data, so users can round-trip the import flow.
  downloadCsv("insightforge-sample-orders.csv", ordersToCsv(DEMO_DATASET.orders.slice(-250)));
}

export function DatasetsView() {
  const { dataset, filters, resetToDemo, categories } = useDashboard();
  const bounds = useMemo(() => getDatasetBounds(dataset.orders), [dataset.orders]);
  // Dataset records honour the global search but show every date and category.
  const records = useMemo(
    () => dataset.orders.filter((o) => matchesFilters(o, ALL_CATEGORIES, filters.search)),
    [dataset.orders, filters.search],
  );

  const details = [
    { label: "Records", value: dataset.orders.length.toLocaleString() },
    { label: "Date coverage", value: bounds ? formatRange(bounds.start, bounds.end) : "—" },
    { label: "Categories", value: categories.length.toString() },
    { label: "Session data", value: dataset.traffic ? "Included" : "Not included" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 xl:grid-cols-5">
        <Card className="xl:col-span-2">
          <CardHeader
            title="Active dataset"
            description="All dashboards read from this dataset"
            action={<Badge tone={dataset.source === "demo" ? "neutral" : "brand"}>{dataset.source === "demo" ? "Demo" : "Uploaded"}</Badge>}
          />
          <div className="p-5">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                <Database className="size-5" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{dataset.name}</p>
                <p className="text-xs text-muted">
                  {dataset.source === "demo"
                    ? "Generated sample data"
                    : `Imported ${new Date(dataset.importedAt).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}`}
                </p>
              </div>
            </div>
            <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3">
              {details.map((d) => (
                <div key={d.label}>
                  <dt className="text-xs text-muted">{d.label}</dt>
                  <dd className="mt-0.5 text-sm font-medium tabular">{d.value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-5 flex flex-wrap gap-2 border-t border-line pt-4">
              <Button size="sm" onClick={() => downloadCsv(`${dataset.name.replace(/\.csv$/i, "")}-export.csv`, ordersToCsv(dataset.orders))}>
                <Download />
                Download dataset
              </Button>
              <Button size="sm" onClick={downloadSample}>
                <FileDown />
                Sample CSV
              </Button>
              {dataset.source === "upload" && (
                <Button size="sm" variant="danger" onClick={resetToDemo}>
                  <RotateCcw />
                  Restore demo data
                </Button>
              )}
            </div>
          </div>
        </Card>
        <div className="xl:col-span-3">
          <CsvUploader />
        </div>
      </div>

      <TransactionsTable
        orders={records}
        title="Dataset records"
        description={`${records.length.toLocaleString()} of ${dataset.orders.length.toLocaleString()} records${filters.search ? " match your search" : ""}`}
      />
    </div>
  );
}
