import type { DashboardAnalytics, Insight } from "@/types";

/** Everything a provider may use. Serializable, so it can be POSTed to an LLM backend as-is. */
export interface InsightContext {
  analytics: DashboardAnalytics;
  datasetName: string;
  scopeLabel: string;
}

export interface InsightProvider {
  readonly id: string;
  readonly label: string;
  readonly description: string;
  generate(context: InsightContext): Promise<Insight[]>;
}
