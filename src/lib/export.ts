import Papa from "papaparse";
import type { CategoryStat, Order, TimeSeriesPoint } from "@/types";

export function ordersToCsv(orders: readonly Order[]): string {
  return Papa.unparse(
    orders.map((o) => ({
      order_id: o.id,
      date: o.date,
      customer: o.customer,
      product: o.product,
      category: o.category,
      quantity: o.quantity,
      amount: o.amount.toFixed(2),
      status: o.status,
    })),
  );
}

export function categoriesToCsv(categories: readonly CategoryStat[]): string {
  return Papa.unparse(
    categories.map((c) => ({
      category: c.category,
      revenue: c.revenue.toFixed(2),
      orders: c.orders,
      revenue_share_pct: c.share.toFixed(2),
      average_order_value: c.averageOrderValue.toFixed(2),
    })),
  );
}

export function seriesToCsv(series: readonly TimeSeriesPoint[]): string {
  return Papa.unparse(
    series.map((p) => ({
      period_start: p.key,
      revenue: p.revenue.toFixed(2),
      orders: p.orders,
      active_customers: p.activeCustomers,
      new_customers: p.newCustomers,
      total_customers: p.totalCustomers,
      sessions: p.sessions ?? "",
    })),
  );
}

export function downloadCsv(filename: string, csv: string): void {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
