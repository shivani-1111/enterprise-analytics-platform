import {
  ALL_CATEGORIES,
  type CategoryStat,
  type DailyTraffic,
  type DashboardAnalytics,
  type DashboardFilters,
  type Dataset,
  type DateRange,
  type DateRangePreset,
  type Granularity,
  type Kpi,
  type Order,
  type OrderStatus,
  type PeriodSummary,
  type TimeSeriesPoint,
} from "@/types";
import {
  addDays,
  addMonths,
  diffDays,
  formatBucketLabel,
  startOfMonth,
  startOfWeek,
} from "@/lib/date";

export const RANGE_OPTIONS: ReadonlyArray<{ value: DateRangePreset; label: string; days: number | null }> = [
  { value: "7d", label: "Last 7 days", days: 7 },
  { value: "30d", label: "Last 30 days", days: 30 },
  { value: "90d", label: "Last 90 days", days: 90 },
  { value: "12m", label: "Last 12 months", days: 365 },
  { value: "all", label: "All time", days: null },
];

const NON_REVENUE_STATUSES: ReadonlySet<OrderStatus> = new Set<OrderStatus>(["Refunded", "Cancelled"]);

export const isRevenueOrder = (order: Order) => !NON_REVENUE_STATUSES.has(order.status);

export const inRange = (date: string, range: DateRange) => date >= range.start && date <= range.end;

export function pctChange(current: number, previous: number | null | undefined): number | null {
  if (previous === null || previous === undefined || previous === 0) return null;
  return ((current - previous) / Math.abs(previous)) * 100;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export function getDatasetBounds(orders: readonly Order[]): DateRange | null {
  if (orders.length === 0) return null;
  let start = orders[0].date;
  let end = orders[0].date;
  for (const o of orders) {
    if (o.date < start) start = o.date;
    if (o.date > end) end = o.date;
  }
  return { start, end };
}

/**
 * Ranges are anchored to the dataset's latest date rather than "today", so historical
 * or uploaded datasets still produce meaningful "last 30 days" views.
 * The previous period is only returned when the dataset fully covers it — a partial
 * comparison window would produce misleading growth numbers.
 */
export function resolveRange(
  preset: DateRangePreset,
  bounds: DateRange,
): { range: DateRange; previous: DateRange | null } {
  const days = RANGE_OPTIONS.find((o) => o.value === preset)?.days ?? null;
  if (days === null) return { range: bounds, previous: null };

  const end = bounds.end;
  const start = addDays(end, -(days - 1));
  const prevEnd = addDays(start, -1);
  const prevStart = addDays(prevEnd, -(days - 1));
  const previous = prevStart >= bounds.start ? { start: prevStart, end: prevEnd } : null;
  return { range: { start, end }, previous };
}

export function pickGranularity(range: DateRange): Granularity {
  const span = diffDays(range.start, range.end) + 1;
  if (span <= 31) return "day";
  if (span <= 120) return "week";
  return "month";
}

export function bucketKey(date: string, granularity: Granularity): string {
  if (granularity === "week") return startOfWeek(date);
  if (granularity === "month") return startOfMonth(date);
  return date;
}

function nextBucket(key: string, granularity: Granularity): string {
  if (granularity === "week") return addDays(key, 7);
  if (granularity === "month") return addMonths(key, 1);
  return addDays(key, 1);
}

export function buildBuckets(range: DateRange, granularity: Granularity): string[] {
  const keys: string[] = [];
  const last = bucketKey(range.end, granularity);
  for (let k = bucketKey(range.start, granularity); k <= last; k = nextBucket(k, granularity)) {
    keys.push(k);
  }
  return keys;
}

export function matchesFilters(order: Order, category: string, search: string): boolean {
  if (category !== ALL_CATEGORIES && order.category !== category) return false;
  const q = search.trim().toLowerCase();
  if (!q) return true;
  return (
    order.id.toLowerCase().includes(q) ||
    order.customer.toLowerCase().includes(q) ||
    order.product.toLowerCase().includes(q) ||
    order.category.toLowerCase().includes(q)
  );
}

export interface FilterScope {
  bounds: DateRange;
  range: DateRange;
  previousRange: DateRange | null;
  /** Orders matching category + search across all dates (used for customer lifecycle). */
  scoped: Order[];
  current: Order[];
  previous: Order[] | null;
}

/** Single filtering pipeline shared by KPIs, charts, table and insights. */
export function scopeOrders(dataset: Dataset, filters: DashboardFilters): FilterScope | null {
  const bounds = getDatasetBounds(dataset.orders);
  if (!bounds) return null;
  const { range, previous: previousRange } = resolveRange(filters.range, bounds);
  const scoped = dataset.orders.filter((o) => matchesFilters(o, filters.category, filters.search));
  return {
    bounds,
    range,
    previousRange,
    scoped,
    current: scoped.filter((o) => inRange(o.date, range)),
    previous: previousRange ? scoped.filter((o) => inRange(o.date, previousRange)) : null,
  };
}

function sumSessions(traffic: readonly DailyTraffic[] | null, range: DateRange): number | null {
  if (!traffic) return null;
  let total = 0;
  for (const t of traffic) if (inRange(t.date, range)) total += t.sessions;
  return total;
}

export function summarize(
  orders: readonly Order[],
  traffic: readonly DailyTraffic[] | null,
  range: DateRange,
): PeriodSummary {
  let revenue = 0;
  let revenueOrders = 0;
  const customers = new Set<string>();
  for (const o of orders) {
    customers.add(o.customer);
    if (isRevenueOrder(o)) {
      revenue += o.amount;
      revenueOrders += 1;
    }
  }
  const sessions = sumSessions(traffic, range);
  return {
    revenue: round2(revenue),
    orders: orders.length,
    revenueOrders,
    refundedOrCancelled: orders.length - revenueOrders,
    activeCustomers: customers.size,
    averageOrderValue: revenueOrders ? round2(revenue / revenueOrders) : 0,
    sessions,
    conversionRate: sessions ? (orders.length / sessions) * 100 : null,
  };
}

export function categoryStats(orders: readonly Order[]): CategoryStat[] {
  const map = new Map<string, { revenue: number; orders: number; revenueOrders: number }>();
  let total = 0;
  for (const o of orders) {
    const entry = map.get(o.category) ?? { revenue: 0, orders: 0, revenueOrders: 0 };
    entry.orders += 1;
    if (isRevenueOrder(o)) {
      entry.revenue += o.amount;
      entry.revenueOrders += 1;
      total += o.amount;
    }
    map.set(o.category, entry);
  }
  return [...map.entries()]
    .map(([category, e]) => ({
      category,
      revenue: round2(e.revenue),
      orders: e.orders,
      share: total ? (e.revenue / total) * 100 : 0,
      averageOrderValue: e.revenueOrders ? round2(e.revenue / e.revenueOrders) : 0,
    }))
    .sort((a, b) => b.revenue - a.revenue);
}

function buildSeries(
  scope: FilterScope,
  traffic: readonly DailyTraffic[] | null,
  granularity: Granularity,
): { series: TimeSeriesPoint[]; customersBeforePeriod: number } {
  const { range } = scope;
  const keys = buildBuckets(range, granularity);
  const index = new Map(keys.map((k, i) => [k, i]));
  const active = keys.map(() => new Set<string>());

  const series: TimeSeriesPoint[] = keys.map((key, i) => {
    const bucketStart = key < range.start ? range.start : key;
    const bucketEndRaw = i + 1 < keys.length ? addDays(keys[i + 1], -1) : range.end;
    const bucketEnd = bucketEndRaw > range.end ? range.end : bucketEndRaw;
    return {
      key,
      label: formatBucketLabel(key, granularity),
      days: diffDays(bucketStart, bucketEnd) + 1,
      revenue: 0,
      orders: 0,
      activeCustomers: 0,
      newCustomers: 0,
      totalCustomers: 0,
      sessions: traffic ? 0 : null,
    };
  });

  for (const o of scope.current) {
    const i = index.get(bucketKey(o.date, granularity));
    if (i === undefined) continue;
    series[i].orders += 1;
    active[i].add(o.customer);
    if (isRevenueOrder(o)) series[i].revenue += o.amount;
  }

  // A customer's first order (within the active category/search scope) marks acquisition.
  const firstSeen = new Map<string, string>();
  for (const o of scope.scoped) {
    const seen = firstSeen.get(o.customer);
    if (!seen || o.date < seen) firstSeen.set(o.customer, o.date);
  }
  let customersBeforePeriod = 0;
  for (const date of firstSeen.values()) {
    if (date < range.start) customersBeforePeriod += 1;
    else if (date <= range.end) {
      const i = index.get(bucketKey(date, granularity));
      if (i !== undefined) series[i].newCustomers += 1;
    }
  }

  if (traffic) {
    for (const t of traffic) {
      if (!inRange(t.date, range)) continue;
      const i = index.get(bucketKey(t.date, granularity));
      if (i !== undefined) series[i].sessions = (series[i].sessions ?? 0) + t.sessions;
    }
  }

  let running = customersBeforePeriod;
  series.forEach((p, i) => {
    p.revenue = round2(p.revenue);
    p.activeCustomers = active[i].size;
    running += p.newCustomers;
    p.totalCustomers = running;
  });

  return { series, customersBeforePeriod };
}

export function computeAnalytics(
  scope: FilterScope,
  traffic: readonly DailyTraffic[] | null,
  filters: DashboardFilters,
): DashboardAnalytics {
  const granularity = pickGranularity(scope.range);
  const { series, customersBeforePeriod } = buildSeries(scope, traffic, granularity);
  const current = summarize(scope.current, traffic, scope.range);
  const previous =
    scope.previous && scope.previousRange ? summarize(scope.previous, traffic, scope.previousRange) : null;

  const narrowed = filters.category !== ALL_CATEGORIES || filters.search.trim() !== "";
  const conversionNote = !traffic
    ? "Requires session data, which this dataset does not include"
    : narrowed
      ? "Filtered orders ÷ all site sessions"
      : undefined;

  const kpis: Kpi[] = [
    {
      key: "revenue",
      label: "Total Revenue",
      value: current.revenue,
      previousValue: previous?.revenue ?? null,
      changePct: pctChange(current.revenue, previous?.revenue),
      format: "currency",
      sparkline: series.map((p) => p.revenue),
    },
    {
      key: "orders",
      label: "Total Orders",
      value: current.orders,
      previousValue: previous?.orders ?? null,
      changePct: pctChange(current.orders, previous?.orders),
      format: "number",
      sparkline: series.map((p) => p.orders),
    },
    {
      key: "customers",
      label: "Active Customers",
      value: current.activeCustomers,
      previousValue: previous?.activeCustomers ?? null,
      changePct: pctChange(current.activeCustomers, previous?.activeCustomers),
      format: "number",
      sparkline: series.map((p) => p.activeCustomers),
    },
    {
      key: "conversion",
      label: "Conversion Rate",
      value: current.conversionRate,
      previousValue: previous?.conversionRate ?? null,
      changePct:
        current.conversionRate !== null ? pctChange(current.conversionRate, previous?.conversionRate) : null,
      format: "percent",
      sparkline: series.map((p) => (p.sessions ? (p.orders / p.sessions) * 100 : 0)),
      note: conversionNote,
    },
  ];

  return {
    range: scope.range,
    previousRange: scope.previousRange,
    rangeDays: diffDays(scope.range.start, scope.range.end) + 1,
    granularity,
    current,
    previous,
    kpis,
    series,
    categories: categoryStats(scope.current),
    previousCategories: scope.previous ? categoryStats(scope.previous) : [],
    newCustomers: series.reduce((sum, p) => sum + p.newCustomers, 0),
    customersBeforePeriod,
  };
}

export function listCategories(orders: readonly Order[]): string[] {
  return [...new Set(orders.map((o) => o.category))].sort((a, b) => a.localeCompare(b));
}
