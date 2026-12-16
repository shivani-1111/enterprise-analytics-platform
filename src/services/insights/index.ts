import type { InsightProvider } from "./types";
import { ruleBasedProvider } from "./rule-based-provider";
import { llmProvider } from "./llm-provider";

export type { InsightContext, InsightProvider } from "./types";
export { generateRuleBasedInsights } from "./rule-based-provider";

const PROVIDERS: Record<string, InsightProvider> = {
  [ruleBasedProvider.id]: ruleBasedProvider,
  [llmProvider.id]: llmProvider,
};

/** Provider selection is configuration, not code: swap engines without touching UI components. */
export const insightProvider: InsightProvider =
  PROVIDERS[process.env.NEXT_PUBLIC_INSIGHTS_PROVIDER ?? ""] ?? ruleBasedProvider;
