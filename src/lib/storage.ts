import { ORDER_STATUSES, type DashboardFilters, type Dataset, type UserPreferences } from "@/types";
import { RANGE_OPTIONS } from "@/lib/analytics";

const KEYS = {
  dataset: "insightforge:v1:dataset",
  filters: "insightforge:v1:filters",
  prefs: "insightforge:v1:prefs",
} as const;

function read(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as unknown) : null;
  } catch {
    return null;
  }
}

/** Returns false when storage is unavailable or the quota is exceeded. */
function write(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;

function isDataset(v: unknown): v is Dataset {
  if (!isRecord(v) || !Array.isArray(v.orders) || typeof v.name !== "string") return false;
  const sample = v.orders[0] as unknown;
  return (
    isRecord(sample) &&
    typeof sample.id === "string" &&
    typeof sample.date === "string" &&
    typeof sample.amount === "number" &&
    (ORDER_STATUSES as readonly unknown[]).includes(sample.status)
  );
}

export const storage = {
  loadDataset(): Dataset | null {
    const v = read(KEYS.dataset);
    return isDataset(v) ? v : null;
  },
  saveDataset(dataset: Dataset): boolean {
    return write(KEYS.dataset, dataset);
  },
  clearDataset(): void {
    try {
      window.localStorage.removeItem(KEYS.dataset);
    } catch {
      /* storage unavailable */
    }
  },
  loadFilters(): Pick<DashboardFilters, "range" | "category"> | null {
    const v = read(KEYS.filters);
    if (!isRecord(v) || typeof v.category !== "string") return null;
    const range = RANGE_OPTIONS.find((o) => o.value === v.range)?.value;
    return range ? { range, category: v.category } : null;
  },
  saveFilters(filters: Pick<DashboardFilters, "range" | "category">): void {
    write(KEYS.filters, filters);
  },
  loadPrefs(): UserPreferences | null {
    const v = read(KEYS.prefs);
    return isRecord(v) && typeof v.sidebarCollapsed === "boolean" ? { sidebarCollapsed: v.sidebarCollapsed } : null;
  },
  savePrefs(prefs: UserPreferences): void {
    write(KEYS.prefs, prefs);
  },
  clearAll(): void {
    try {
      Object.values(KEYS).forEach((k) => window.localStorage.removeItem(k));
    } catch {
      /* storage unavailable */
    }
  },
};
