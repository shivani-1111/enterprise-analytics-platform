import type { Insight } from "@/types";
import type { InsightContext, InsightProvider } from "./types";
import { ruleBasedProvider } from "./rule-based-provider";

/**
 * LLM-backed provider. Sends the serialized analytics (not raw rows) to the server route
 * at /api/insights, which holds the API key. Falls back to the deterministic engine if the
 * route is not configured or fails, so the UI never shows fabricated content.
 *
 * Enable with NEXT_PUBLIC_INSIGHTS_PROVIDER=llm once the route is implemented.
 */
export const llmProvider: InsightProvider = {
  id: "llm",
  label: "LLM narrative (server route)",
  description: "Summarises the computed analytics with a language model via /api/insights.",
  async generate(context: InsightContext): Promise<Insight[]> {
    try {
      const response = await fetch("/api/insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(context),
      });
      if (!response.ok) throw new Error(`Insights route returned ${response.status}`);
      const body = (await response.json()) as { insights?: Insight[] };
      if (!Array.isArray(body.insights)) throw new Error("Malformed insights response");
      return body.insights;
    } catch {
      return ruleBasedProvider.generate(context);
    }
  },
};
