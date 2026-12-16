"use client";

import { useCallback, useEffect, useState } from "react";
import type { Insight } from "@/types";
import { useDashboard } from "@/context/dashboard-context";
import { insightProvider } from "@/services/insights";
import { RANGE_OPTIONS } from "@/lib/analytics";

interface InsightsState {
  status: "loading" | "ready" | "error";
  insights: Insight[];
  error?: string;
  generatedAt?: string;
}

/**
 * Providers are async (an LLM call is), so generation is modelled as an effect keyed on the
 * analytics object. Stale responses are discarded when filters change mid-flight.
 */
export function useInsights() {
  const { analytics, dataset, filters } = useDashboard();
  const [state, setState] = useState<InsightsState>({ status: "loading", insights: [] });
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    if (!analytics) {
      setState({ status: "ready", insights: [] });
      return;
    }
    let cancelled = false;
    setState((s) => ({ ...s, status: "loading" }));
    const rangeLabel = RANGE_OPTIONS.find((o) => o.value === filters.range)?.label ?? "";
    insightProvider
      .generate({
        analytics,
        datasetName: dataset.name,
        scopeLabel: [rangeLabel, filters.category !== "all" ? filters.category : null, filters.search ? `“${filters.search}”` : null]
          .filter(Boolean)
          .join(" · "),
      })
      .then((insights) => {
        if (!cancelled) setState({ status: "ready", insights, generatedAt: new Date().toISOString() });
      })
      .catch((error: unknown) => {
        if (!cancelled)
          setState({ status: "error", insights: [], error: error instanceof Error ? error.message : "Failed to generate insights" });
      });
    return () => {
      cancelled = true;
    };
  }, [analytics, dataset.name, filters.range, filters.category, filters.search, nonce]);

  const refresh = useCallback(() => setNonce((n) => n + 1), []);

  return { ...state, provider: insightProvider, refresh };
}
