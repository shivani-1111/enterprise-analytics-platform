"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Inbox } from "lucide-react";
import type { Order } from "@/types";
import { formatDisplayDate } from "@/lib/date";
import { formatCurrencyPrecise } from "@/lib/format";
import { Card, CardHeader } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/feedback";
import { cn } from "@/lib/utils";

type SortKey = "id" | "customer" | "product" | "category" | "date" | "amount" | "status";
type SortDir = "asc" | "desc";

const COLUMNS: { key: SortKey; label: string; className?: string; align?: "right" }[] = [
  { key: "id", label: "Order ID" },
  { key: "customer", label: "Customer" },
  { key: "product", label: "Product", className: "hidden md:table-cell" },
  { key: "category", label: "Category", className: "hidden lg:table-cell" },
  { key: "date", label: "Date" },
  { key: "amount", label: "Amount", align: "right" },
  { key: "status", label: "Status", className: "hidden sm:table-cell" },
];

const PAGE_SIZE = 10;

function compare(a: Order, b: Order, key: SortKey): number {
  if (key === "amount") return a.amount - b.amount;
  return a[key].localeCompare(b[key]);
}

interface TransactionsTableProps {
  orders: Order[];
  title?: string;
  description?: string;
}

export function TransactionsTable({ orders, title = "Recent transactions", description }: TransactionsTableProps) {
  const [sort, setSort] = useState<{ key: SortKey; dir: SortDir }>({ key: "date", dir: "desc" });
  const [page, setPage] = useState(1);

  const sorted = useMemo(() => {
    const factor = sort.dir === "asc" ? 1 : -1;
    return [...orders].sort((a, b) => compare(a, b, sort.key) * factor || b.id.localeCompare(a.id));
  }, [orders, sort]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  // Clamp instead of resetting via effect when the filtered set shrinks.
  const currentPage = Math.min(page, totalPages);
  const rows = sorted.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const firstRow = sorted.length ? (currentPage - 1) * PAGE_SIZE + 1 : 0;

  const toggleSort = (key: SortKey) => {
    setSort((s) => (s.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: key === "amount" || key === "date" ? "desc" : "asc" }));
    setPage(1);
  };

  return (
    <Card>
      <CardHeader
        title={title}
        description={description ?? `${orders.length.toLocaleString()} orders match the current filters`}
      />
      {orders.length === 0 ? (
        <EmptyState icon={Inbox} title="No transactions found" description="Adjust the search, category or date range." />
      ) : (
        <>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-y border-line bg-canvas/60">
                  {COLUMNS.map((col) => {
                    const active = sort.key === col.key;
                    const SortIcon = !active ? ArrowUpDown : sort.dir === "asc" ? ArrowUp : ArrowDown;
                    return (
                      <th
                        key={col.key}
                        scope="col"
                        aria-sort={active ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}
                        className={cn("px-5 py-2.5 font-medium whitespace-nowrap text-muted", col.className, col.align === "right" ? "text-right" : "text-left")}
                      >
                        <button
                          type="button"
                          onClick={() => toggleSort(col.key)}
                          className={cn("inline-flex items-center gap-1 text-xs hover:text-ink", active && "text-ink")}
                        >
                          {col.label}
                          <SortIcon className={cn("size-3", !active && "opacity-40")} />
                        </button>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((o) => (
                  <tr key={o.id} className="transition-colors hover:bg-canvas/70">
                    <td className="px-5 py-3 font-mono text-xs whitespace-nowrap text-muted">{o.id}</td>
                    <td className="px-5 py-3 font-medium whitespace-nowrap text-ink">{o.customer}</td>
                    <td className="hidden max-w-[220px] truncate px-5 py-3 text-ink md:table-cell" title={o.product}>
                      {o.product}
                      {o.quantity > 1 && <span className="ml-1 text-xs text-muted">×{o.quantity}</span>}
                    </td>
                    <td className="hidden px-5 py-3 whitespace-nowrap text-muted lg:table-cell">{o.category}</td>
                    <td className="px-5 py-3 whitespace-nowrap text-muted tabular">{formatDisplayDate(o.date)}</td>
                    <td className="px-5 py-3 text-right font-medium whitespace-nowrap text-ink tabular">{formatCurrencyPrecise(o.amount)}</td>
                    <td className="hidden px-5 py-3 sm:table-cell">
                      <StatusBadge status={o.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-3">
            <p className="text-xs text-muted tabular">
              Showing {firstRow.toLocaleString()}–{Math.min(currentPage * PAGE_SIZE, sorted.length).toLocaleString()} of{" "}
              {sorted.length.toLocaleString()}
            </p>
            <div className="flex items-center gap-2">
              <span className="hidden text-xs text-muted sm:inline tabular">
                Page {currentPage} of {totalPages}
              </span>
              <Button size="sm" onClick={() => setPage(currentPage - 1)} disabled={currentPage <= 1} aria-label="Previous page">
                <ChevronLeft />
              </Button>
              <Button size="sm" onClick={() => setPage(currentPage + 1)} disabled={currentPage >= totalPages} aria-label="Next page">
                <ChevronRight />
              </Button>
            </div>
          </div>
        </>
      )}
    </Card>
  );
}
