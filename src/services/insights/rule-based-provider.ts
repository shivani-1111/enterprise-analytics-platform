import type { DashboardAnalytics, Insight, InsightTone } from "@/types";
import { pctChange } from "@/lib/analytics";
import { formatChange, formatCurrency, formatCurrencyPrecise, formatNumber, formatPercent } from "@/lib/format";
import type { InsightContext, InsightProvider } from "./types";

type Rule = (a: DashboardAnalytics) => Insight | null;

const tone = (change: number): InsightTone => (change >= 0 ? "positive" : "negative");

const revenueTrend: Rule = (a) => {
  const { current, previous, rangeDays } = a;
  if (current.orders === 0) return null;
  if (!previous || previous.revenue === 0) {
    return {
      id: "revenue-total",
      tone: "neutral",
      title: `Revenue totaled ${formatCurrency(current.revenue)}`,
      detail: `Generated from ${formatNumber(current.revenueOrders)} revenue-bearing orders. The dataset does not fully cover a comparable previous period, so no growth rate is shown.`,
      metric: formatCurrency(current.revenue),
    };
  }
  const change = pctChange(current.revenue, previous.revenue) ?? 0;
  return {
    id: "revenue-trend",
    tone: tone(change),
    title: `Revenue ${change >= 0 ? "increased" : "decreased"} ${formatPercent(Math.abs(change))}`,
    detail: `${formatCurrency(current.revenue)} in the selected ${rangeDays} days versus ${formatCurrency(previous.revenue)} in the previous ${rangeDays} days.`,
    metric: formatChange(change),
  };
};

const topCategory: Rule = (a) => {
  const top = a.categories[0];
  if (!top || top.revenue === 0) return null;
  return {
    id: "top-category",
    tone: "neutral",
    title: `${top.category} is the top revenue category`,
    detail: `${top.category} generated ${formatCurrency(top.revenue)} — ${formatPercent(top.share)} of revenue — across ${formatNumber(top.orders)} orders.`,
    metric: formatPercent(top.share),
  };
};

/** Compares average *daily* revenue between consecutive buckets so partial buckets don't create false dips. */
const largestDip: Rule = (a) => {
  let worst: { change: number; from: number; to: number } | null = null;
  for (let i = 1; i < a.series.length; i++) {
    const prev = a.series[i - 1];
    const cur = a.series[i];
    const prevDaily = prev.revenue / prev.days;
    const curDaily = cur.revenue / cur.days;
    if (prevDaily <= 0) continue;
    const change = ((curDaily - prevDaily) / prevDaily) * 100;
    if (!worst || change < worst.change) worst = { change, from: i - 1, to: i };
  }
  if (!worst || worst.change > -10) return null;
  const from = a.series[worst.from];
  const to = a.series[worst.to];
  const unit = a.granularity === "day" ? "" : " average daily";
  return {
    id: "largest-dip",
    tone: "negative",
    title: `Sales declined during ${to.label}`,
    detail: `${unit ? "Average daily revenue" : "Revenue"} fell ${formatPercent(Math.abs(worst.change))} from ${from.label} (${formatCurrency(from.revenue / from.days)}${unit}) to ${to.label} (${formatCurrency(to.revenue / to.days)}${unit}).`,
    metric: formatChange(worst.change),
  };
};

const averageOrderValue: Rule = (a) => {
  if (a.current.revenueOrders === 0) return null;
  const change = a.previous ? pctChange(a.current.averageOrderValue, a.previous.averageOrderValue) : null;
  return {
    id: "aov",
    tone: change === null ? "neutral" : tone(change),
    title: `Average order value is ${formatCurrencyPrecise(a.current.averageOrderValue)}`,
    detail:
      change === null
        ? `Calculated across ${formatNumber(a.current.revenueOrders)} revenue-bearing orders.`
        : `${change >= 0 ? "Up" : "Down"} ${formatPercent(Math.abs(change))} from ${formatCurrencyPrecise(a.previous?.averageOrderValue ?? 0)} in the previous period.`,
    metric: change === null ? undefined : formatChange(change),
  };
};

const customerGrowth: Rule = (a) => {
  if (a.newCustomers === 0) return null;
  const base = a.customersBeforePeriod;
  if (base === 0) {
    return {
      id: "customer-growth",
      tone: "positive",
      title: `${formatNumber(a.newCustomers)} customers acquired`,
      detail: "All customers in this view placed their first order within the selected period.",
    };
  }
  const growth = (a.newCustomers / base) * 100;
  return {
    id: "customer-growth",
    tone: "positive",
    title: `Customer base grew ${formatPercent(growth)}`,
    detail: `${formatNumber(a.newCustomers)} new customers placed a first order, taking the base from ${formatNumber(base)} to ${formatNumber(base + a.newCustomers)}.`,
    metric: formatChange(growth),
  };
};

const categoryMomentum: Rule = (a) => {
  if (a.previousCategories.length === 0) return null;
  const previous = new Map(a.previousCategories.map((c) => [c.category, c.revenue]));
  let best: { category: string; change: number; delta: number } | null = null;
  for (const c of a.categories) {
    const prev = previous.get(c.category);
    if (!prev) continue;
    const change = pctChange(c.revenue, prev) ?? 0;
    const delta = c.revenue - prev;
    if (!best || Math.abs(delta) > Math.abs(best.delta)) best = { category: c.category, change, delta };
  }
  if (!best || Math.abs(best.change) < 5) return null;
  return {
    id: "category-momentum",
    tone: tone(best.change),
    title: `${best.category} revenue ${best.change >= 0 ? "up" : "down"} ${formatPercent(Math.abs(best.change))}`,
    detail: `The largest absolute shift of any category versus the previous period (${best.delta >= 0 ? "+" : "−"}${formatCurrency(Math.abs(best.delta))}).`,
    metric: formatChange(best.change),
  };
};

const refundRate: Rule = (a) => {
  if (a.current.orders < 20) return null;
  const rate = (a.current.refundedOrCancelled / a.current.orders) * 100;
  return {
    id: "refund-rate",
    tone: rate >= 8 ? "warning" : "neutral",
    title: `Refunds and cancellations at ${formatPercent(rate)}`,
    detail: `${formatNumber(a.current.refundedOrCancelled)} of ${formatNumber(a.current.orders)} orders were refunded or cancelled and are excluded from revenue.`,
    metric: formatPercent(rate),
  };
};

const conversion: Rule = (a) => {
  const cur = a.current.conversionRate;
  const prev = a.previous?.conversionRate ?? null;
  if (cur === null || prev === null) return null;
  const delta = cur - prev;
  return {
    id: "conversion",
    tone: tone(delta),
    title: `Conversion ${delta >= 0 ? "improved" : "slipped"} to ${formatPercent(cur, 2)}`,
    detail: `${delta >= 0 ? "Up" : "Down"} ${Math.abs(delta).toFixed(2)} percentage points from ${formatPercent(prev, 2)} in the previous period.`,
    metric: `${delta >= 0 ? "+" : "−"}${Math.abs(delta).toFixed(2)} pp`,
  };
};

const RULES: Rule[] = [
  revenueTrend,
  topCategory,
  largestDip,
  categoryMomentum,
  averageOrderValue,
  customerGrowth,
  conversion,
  refundRate,
];

/** Pure function — every statement is derived from the analytics object; nothing is invented. */
export function generateRuleBasedInsights(analytics: DashboardAnalytics): Insight[] {
  return RULES.map((rule) => rule(analytics)).filter((i): i is Insight => i !== null);
}

export const ruleBasedProvider: InsightProvider = {
  id: "rule-based",
  label: "Deterministic rules engine",
  description: "Insights computed directly from the filtered dataset. No external calls.",
  generate: async (context: InsightContext) => generateRuleBasedInsights(context.analytics),
};
