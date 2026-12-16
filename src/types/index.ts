export const ORDER_STATUSES = [
  "Completed",
  "Shipped",
  "Processing",
  "Pending",
  "Refunded",
  "Cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** Dates are ISO calendar dates (YYYY-MM-DD) to avoid timezone drift. */
export interface Order {
  id: string;
  date: string;
  customer: string;
  product: string;
  category: string;
  quantity: number;
  amount: number;
  status: OrderStatus;
}

export interface DailyTraffic {
  date: string;
  sessions: number;
}

export type DatasetSource = "demo" | "upload";

export interface Dataset {
  id: string;
  name: string;
  source: DatasetSource;
  importedAt: string;
  orders: Order[];
  /** Site sessions per day. Required for conversion rate; uploads usually lack it. */
  traffic: DailyTraffic[] | null;
}

export type DateRangePreset = "7d" | "30d" | "90d" | "12m" | "all";

export const ALL_CATEGORIES = "all";

export interface DashboardFilters {
  range: DateRangePreset;
  /** A category name, or ALL_CATEGORIES. */
  category: string;
  search: string;
}

export interface DateRange {
  start: string;
  end: string;
}

export type Granularity = "day" | "week" | "month";

export type MetricFormat = "currency" | "number" | "percent";

export type KpiKey = "revenue" | "orders" | "customers" | "conversion";

export interface Kpi {
  key: KpiKey;
  label: string;
  value: number | null;
  previousValue: number | null;
  changePct: number | null;
  format: MetricFormat;
  sparkline: number[];
  note?: string;
}

export interface TimeSeriesPoint {
  key: string;
  label: string;
  /** Number of calendar days of the bucket inside the selected range (partial buckets < full). */
  days: number;
  revenue: number;
  orders: number;
  activeCustomers: number;
  newCustomers: number;
  totalCustomers: number;
  sessions: number | null;
}

export interface CategoryStat {
  category: string;
  revenue: number;
  orders: number;
  share: number;
  averageOrderValue: number;
}

export interface PeriodSummary {
  revenue: number;
  orders: number;
  /** Orders counted toward revenue (excludes refunded/cancelled). */
  revenueOrders: number;
  refundedOrCancelled: number;
  activeCustomers: number;
  averageOrderValue: number;
  sessions: number | null;
  conversionRate: number | null;
}

export interface DashboardAnalytics {
  range: DateRange;
  previousRange: DateRange | null;
  rangeDays: number;
  granularity: Granularity;
  current: PeriodSummary;
  previous: PeriodSummary | null;
  kpis: Kpi[];
  series: TimeSeriesPoint[];
  categories: CategoryStat[];
  previousCategories: CategoryStat[];
  newCustomers: number;
  customersBeforePeriod: number;
}

export type InsightTone = "positive" | "negative" | "neutral" | "warning";

export interface Insight {
  id: string;
  tone: InsightTone;
  title: string;
  detail: string;
  metric?: string;
}

export type NotificationTone = "info" | "success" | "warning";

export interface AppNotification {
  id: string;
  title: string;
  description: string;
  createdAt: string;
  read: boolean;
  tone: NotificationTone;
}

export interface UserPreferences {
  sidebarCollapsed: boolean;
}
