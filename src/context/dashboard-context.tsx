"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, type ReactNode } from "react";
import {
  ALL_CATEGORIES,
  type AppNotification,
  type DashboardAnalytics,
  type DashboardFilters,
  type Dataset,
  type NotificationTone,
  type Order,
  type UserPreferences,
} from "@/types";
import { DEMO_DATASET } from "@/data/demo-data";
import { computeAnalytics, listCategories, scopeOrders, type FilterScope } from "@/lib/analytics";
import { storage } from "@/lib/storage";
import { createId } from "@/lib/utils";

interface State {
  hydrated: boolean;
  dataset: Dataset;
  filters: DashboardFilters;
  prefs: UserPreferences;
  notifications: AppNotification[];
}

type Action =
  | { type: "hydrate"; dataset: Dataset | null; filters: Partial<DashboardFilters> | null; prefs: UserPreferences | null }
  | { type: "setFilters"; patch: Partial<DashboardFilters> }
  | { type: "setDataset"; dataset: Dataset }
  | { type: "setPrefs"; prefs: UserPreferences }
  | { type: "notify"; notification: AppNotification }
  | { type: "markAllRead" }
  | { type: "clearNotifications" };

const DEFAULT_FILTERS: DashboardFilters = { range: "30d", category: ALL_CATEGORIES, search: "" };

const initialState: State = {
  hydrated: false,
  dataset: DEMO_DATASET,
  filters: DEFAULT_FILTERS,
  prefs: { sidebarCollapsed: false },
  notifications: [
    {
      id: "welcome",
      title: "Workspace ready",
      description: "Northwind Retail demo data is loaded. Upload a CSV from Datasets to analyse your own orders.",
      createdAt: DEMO_DATASET.importedAt,
      read: false,
      tone: "info",
    },
  ],
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "hydrate": {
      const dataset = action.dataset ?? state.dataset;
      const filters = { ...state.filters, ...action.filters };
      // A persisted category may not exist in the (possibly different) dataset.
      if (filters.category !== ALL_CATEGORIES && !dataset.orders.some((o) => o.category === filters.category)) {
        filters.category = ALL_CATEGORIES;
      }
      return { ...state, hydrated: true, dataset, filters, prefs: action.prefs ?? state.prefs };
    }
    case "setFilters":
      return { ...state, filters: { ...state.filters, ...action.patch } };
    case "setDataset":
      return { ...state, dataset: action.dataset, filters: { ...state.filters, category: ALL_CATEGORIES, search: "" } };
    case "setPrefs":
      return { ...state, prefs: action.prefs };
    case "notify":
      return { ...state, notifications: [action.notification, ...state.notifications].slice(0, 20) };
    case "markAllRead":
      return { ...state, notifications: state.notifications.map((n) => ({ ...n, read: true })) };
    case "clearNotifications":
      return { ...state, notifications: [] };
  }
}

interface DashboardContextValue {
  hydrated: boolean;
  dataset: Dataset;
  filters: DashboardFilters;
  prefs: UserPreferences;
  notifications: AppNotification[];
  categories: string[];
  scope: FilterScope | null;
  analytics: DashboardAnalytics | null;
  /** Orders in the selected period after all filters, newest first. */
  filteredOrders: Order[];
  setFilters: (patch: Partial<DashboardFilters>) => void;
  resetFilters: () => void;
  importDataset: (dataset: Dataset) => void;
  resetToDemo: () => void;
  clearLocalData: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  notify: (title: string, description: string, tone?: NotificationTone) => void;
  markAllRead: () => void;
  clearNotifications: () => void;
}

const DashboardContext = createContext<DashboardContextValue | null>(null);

export function DashboardProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Sync from localStorage once on mount (external system). Rendering demo data on the
  // server and hydrating here avoids SSR/client markup mismatches.
  useEffect(() => {
    dispatch({
      type: "hydrate",
      dataset: storage.loadDataset(),
      filters: storage.loadFilters(),
      prefs: storage.loadPrefs(),
    });
  }, []);

  const notify = useCallback((title: string, description: string, tone: NotificationTone = "info") => {
    dispatch({
      type: "notify",
      notification: { id: createId("ntf"), title, description, tone, read: false, createdAt: new Date().toISOString() },
    });
  }, []);

  const setFilters = useCallback(
    (patch: Partial<DashboardFilters>) => {
      dispatch({ type: "setFilters", patch });
      if (patch.range !== undefined || patch.category !== undefined) {
        const next = { ...state.filters, ...patch };
        storage.saveFilters({ range: next.range, category: next.category });
      }
    },
    [state.filters],
  );

  const resetFilters = useCallback(() => {
    dispatch({ type: "setFilters", patch: DEFAULT_FILTERS });
    storage.saveFilters({ range: DEFAULT_FILTERS.range, category: DEFAULT_FILTERS.category });
  }, []);

  const importDataset = useCallback(
    (dataset: Dataset) => {
      dispatch({ type: "setDataset", dataset });
      storage.saveFilters({ range: state.filters.range, category: ALL_CATEGORIES });
      const persisted = storage.saveDataset(dataset);
      notify(
        "Dataset imported",
        `${dataset.orders.length.toLocaleString()} records from ${dataset.name}.${persisted ? "" : " Too large to persist locally — it will reset on reload."}`,
        persisted ? "success" : "warning",
      );
    },
    [notify, state.filters.range],
  );

  const resetToDemo = useCallback(() => {
    storage.clearDataset();
    dispatch({ type: "setDataset", dataset: DEMO_DATASET });
    notify("Demo data restored", "Switched back to the Northwind Retail demo dataset.");
  }, [notify]);

  const clearLocalData = useCallback(() => {
    storage.clearAll();
    dispatch({ type: "setDataset", dataset: DEMO_DATASET });
    dispatch({ type: "setFilters", patch: DEFAULT_FILTERS });
    dispatch({ type: "setPrefs", prefs: { sidebarCollapsed: false } });
    notify("Local data cleared", "Saved datasets, filters and preferences were removed from this browser.");
  }, [notify]);

  const setSidebarCollapsed = useCallback((collapsed: boolean) => {
    const prefs = { sidebarCollapsed: collapsed };
    dispatch({ type: "setPrefs", prefs });
    storage.savePrefs(prefs);
  }, []);

  const markAllRead = useCallback(() => dispatch({ type: "markAllRead" }), []);
  const clearNotifications = useCallback(() => dispatch({ type: "clearNotifications" }), []);

  // Derived data — computed, never stored.
  const scope = useMemo(() => scopeOrders(state.dataset, state.filters), [state.dataset, state.filters]);
  const analytics = useMemo(
    () => (scope ? computeAnalytics(scope, state.dataset.traffic, state.filters) : null),
    [scope, state.dataset.traffic, state.filters],
  );
  const filteredOrders = useMemo(
    () => (scope ? [...scope.current].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)) : []),
    [scope],
  );
  const categories = useMemo(() => listCategories(state.dataset.orders), [state.dataset.orders]);

  const value = useMemo<DashboardContextValue>(
    () => ({
      ...state,
      categories,
      scope,
      analytics,
      filteredOrders,
      setFilters,
      resetFilters,
      importDataset,
      resetToDemo,
      clearLocalData,
      setSidebarCollapsed,
      notify,
      markAllRead,
      clearNotifications,
    }),
    [
      state,
      categories,
      scope,
      analytics,
      filteredOrders,
      setFilters,
      resetFilters,
      importDataset,
      resetToDemo,
      clearLocalData,
      setSidebarCollapsed,
      notify,
      markAllRead,
      clearNotifications,
    ],
  );

  return <DashboardContext.Provider value={value}>{children}</DashboardContext.Provider>;
}

export function useDashboard(): DashboardContextValue {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error("useDashboard must be used within <DashboardProvider>");
  return ctx;
}
