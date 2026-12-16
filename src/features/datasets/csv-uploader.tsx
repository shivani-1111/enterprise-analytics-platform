"use client";

import { useRef, useState, type DragEvent } from "react";
import { CircleAlert, CircleCheck, FileSpreadsheet, LoaderCircle, Upload, X } from "lucide-react";
import type { Dataset } from "@/types";
import { useDashboard } from "@/context/dashboard-context";
import { CsvValidationError, parseCsvFile, REQUIRED_COLUMNS, validateCsvFile, type CsvParseResult } from "@/lib/csv";
import { formatRange } from "@/lib/date";
import { formatCurrencyPrecise } from "@/lib/format";
import { createId, cn } from "@/lib/utils";
import { Card, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge, StatusBadge } from "@/components/ui/badge";

type UploadState =
  | { status: "idle" }
  | { status: "parsing"; fileName: string }
  | { status: "preview"; result: CsvParseResult }
  | { status: "error"; fileName?: string; message: string; missingColumns: string[] }
  | { status: "imported"; fileName: string; count: number };

const PREVIEW_ROWS = 8;

export function CsvUploader() {
  const { importDataset } = useDashboard();
  const [state, setState] = useState<UploadState>({ status: "idle" });
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    const invalid = validateCsvFile(file);
    if (invalid) {
      setState({ status: "error", fileName: file.name, message: invalid, missingColumns: [] });
      return;
    }
    setState({ status: "parsing", fileName: file.name });
    try {
      const result = await parseCsvFile(file);
      setState({ status: "preview", result });
    } catch (error) {
      setState({
        status: "error",
        fileName: file.name,
        message: error instanceof Error ? error.message : "Unexpected error while parsing the file.",
        missingColumns: error instanceof CsvValidationError ? error.missingColumns : [],
      });
    }
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) void handleFile(file);
  };

  const confirmImport = (result: CsvParseResult) => {
    const dataset: Dataset = {
      id: createId("ds"),
      name: result.fileName,
      source: "upload",
      importedAt: new Date().toISOString(),
      orders: result.orders,
      traffic: null,
    };
    importDataset(dataset);
    setState({ status: "imported", fileName: result.fileName, count: result.orders.length });
  };

  const reset = () => {
    setState({ status: "idle" });
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <Card>
      <CardHeader
        title="Import orders from CSV"
        description={
          <>
            Required columns: <span className="font-mono text-[11px]">{REQUIRED_COLUMNS.join(", ")}</span>. Optional: quantity, status.
          </>
        }
      />
      <div className="p-5">
        {state.status !== "preview" && (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            className={cn(
              "flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors",
              dragging ? "border-brand-400 bg-brand-50" : "border-line bg-canvas/50",
            )}
          >
            {state.status === "parsing" ? (
              <>
                <LoaderCircle className="mb-3 size-8 animate-spin text-brand-600" />
                <p className="text-sm font-medium">Parsing {state.fileName}…</p>
                <p className="mt-1 text-xs text-muted">Validating rows and columns</p>
              </>
            ) : (
              <>
                <div className="mb-3 flex size-11 items-center justify-center rounded-full bg-white text-brand-600 shadow-card">
                  <Upload className="size-5" />
                </div>
                <p className="text-sm font-medium">
                  Drag and drop a CSV file, or{" "}
                  <button type="button" onClick={() => inputRef.current?.click()} className="text-brand-700 underline-offset-2 hover:underline">
                    browse
                  </button>
                </p>
                <p className="mt-1 text-xs text-muted">Up to 10 MB · parsed locally in your browser</p>
              </>
            )}
            <input
              ref={inputRef}
              type="file"
              accept=".csv,text/csv"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleFile(file);
              }}
            />
          </div>
        )}

        {state.status === "error" && (
          <div role="alert" className="mt-4 flex gap-3 rounded-lg border border-red-200 bg-red-50 p-4">
            <CircleAlert className="mt-0.5 size-4 shrink-0 text-red-600" />
            <div className="min-w-0 flex-1 text-sm">
              <p className="font-medium text-red-800">
                {state.fileName ? `Couldn’t import ${state.fileName}` : "Couldn’t import file"}
              </p>
              <p className="mt-0.5 text-red-700">{state.message}</p>
              {state.missingColumns.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {state.missingColumns.map((c) => (
                    <Badge key={c} tone="danger" className="font-mono">
                      {c}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
            <button type="button" onClick={reset} className="self-start text-red-700 hover:text-red-900" aria-label="Dismiss">
              <X className="size-4" />
            </button>
          </div>
        )}

        {state.status === "imported" && (
          <div role="status" className="mt-4 flex items-center gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm">
            <CircleCheck className="size-4 shrink-0 text-emerald-600" />
            <p className="flex-1 text-emerald-800">
              Imported <strong>{state.count.toLocaleString()}</strong> records from {state.fileName}. Dashboards, charts and insights now use
              this dataset.
            </p>
            <Button size="sm" variant="ghost" onClick={reset}>
              Dismiss
            </Button>
          </div>
        )}

        {state.status === "preview" && <CsvPreview result={state.result} onCancel={reset} onConfirm={() => confirmImport(state.result)} />}
      </div>
    </Card>
  );
}

function CsvPreview({ result, onCancel, onConfirm }: { result: CsvParseResult; onCancel: () => void; onConfirm: () => void }) {
  const stats = [
    { label: "Rows in file", value: result.totalRows.toLocaleString() },
    { label: "Valid records", value: result.orders.length.toLocaleString() },
    { label: "Rejected rows", value: result.errorCount.toLocaleString() },
    { label: "Date range", value: result.dateRange ? formatRange(result.dateRange.start, result.dateRange.end) : "—" },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <span className="flex size-9 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
          <FileSpreadsheet className="size-4" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{result.fileName}</p>
          <p className="text-xs text-muted">Review the parsed data before importing</p>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-lg border border-line bg-canvas/50 px-3 py-2.5">
            <dt className="text-[11px] font-medium text-muted uppercase">{s.label}</dt>
            <dd className="mt-0.5 text-sm font-semibold tabular">{s.value}</dd>
          </div>
        ))}
      </dl>

      <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted">
        Mapped columns:
        {result.detectedColumns.map((c) => (
          <Badge key={c} tone="brand" className="font-mono">
            {c}
          </Badge>
        ))}
        {result.ignoredColumns.length > 0 && <span className="ml-1">· ignored: {result.ignoredColumns.join(", ")}</span>}
      </div>

      <div className="overflow-x-auto rounded-lg border border-line">
        <table className="w-full text-xs">
          <thead className="bg-canvas text-left text-muted">
            <tr>
              {["Order ID", "Date", "Customer", "Product", "Category", "Qty", "Amount", "Status"].map((h) => (
                <th key={h} className="px-3 py-2 font-medium whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {result.orders.slice(0, PREVIEW_ROWS).map((o) => (
              <tr key={o.id}>
                <td className="px-3 py-2 font-mono whitespace-nowrap">{o.id}</td>
                <td className="px-3 py-2 whitespace-nowrap tabular">{o.date}</td>
                <td className="px-3 py-2 whitespace-nowrap">{o.customer}</td>
                <td className="max-w-[180px] truncate px-3 py-2">{o.product}</td>
                <td className="px-3 py-2 whitespace-nowrap">{o.category}</td>
                <td className="px-3 py-2 tabular">{o.quantity}</td>
                <td className="px-3 py-2 text-right whitespace-nowrap tabular">{formatCurrencyPrecise(o.amount)}</td>
                <td className="px-3 py-2">
                  <StatusBadge status={o.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {result.orders.length > PREVIEW_ROWS && (
          <p className="border-t border-line bg-canvas/40 px-3 py-2 text-xs text-muted">
            + {(result.orders.length - PREVIEW_ROWS).toLocaleString()} more valid records
          </p>
        )}
      </div>

      {result.errorCount > 0 && (
        <details className="rounded-lg border border-amber-200 bg-amber-50/60 p-3 text-xs">
          <summary className="cursor-pointer font-medium text-amber-900">
            {result.errorCount.toLocaleString()} row{result.errorCount === 1 ? "" : "s"} will be skipped — view details
          </summary>
          <ul className="mt-2 max-h-40 space-y-1 overflow-y-auto text-amber-900">
            {result.errors.map((e) => (
              <li key={e.row}>
                <span className="font-mono">Row {e.row}:</span> {e.message}
              </li>
            ))}
            {result.errorCount > result.errors.length && <li>…and {result.errorCount - result.errors.length} more</li>}
          </ul>
        </details>
      )}

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button onClick={onCancel}>Cancel</Button>
        <Button variant="primary" onClick={onConfirm}>
          <CircleCheck />
          Import {result.orders.length.toLocaleString()} records
        </Button>
      </div>
    </div>
  );
}
