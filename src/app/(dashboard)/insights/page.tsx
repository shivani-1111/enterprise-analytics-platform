import type { Metadata } from "next";
import { InsightsView } from "@/features/insights/insights-view";

export const metadata: Metadata = { title: "AI Insights" };

export default function Page() {
  return <InsightsView />;
}
