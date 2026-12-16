"use client";

import { Cpu, RefreshCw, ShieldCheck } from "lucide-react";
import { useInsights } from "@/hooks/use-insights";
import { Card, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FilterBar } from "@/components/dashboard/filter-bar";
import { InsightsList } from "@/components/dashboard/insights-list";
import { cn } from "@/lib/utils";

export function InsightsView() {
  const { insights, status, error, refresh, provider, generatedAt } = useInsights();
  const counts = {
    positive: insights.filter((i) => i.tone === "positive").length,
    attention: insights.filter((i) => i.tone === "negative" || i.tone === "warning").length,
  };

  return (
    <div className="space-y-6">
      <FilterBar />
      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader
            title="Automated findings"
            description={
              generatedAt
                ? `Generated ${new Date(generatedAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })} for the current selection`
                : "Generating…"
            }
            action={
              <Button size="sm" onClick={refresh} disabled={status === "loading"}>
                <RefreshCw className={cn(status === "loading" && "animate-spin")} />
                Regenerate
              </Button>
            }
          />
          <div className="p-5">
            {status === "error" ? (
              <p className="text-sm text-red-700">{error}</p>
            ) : (
              <InsightsList insights={insights} loading={status === "loading"} />
            )}
          </div>
        </Card>

        <div className="space-y-4">
          <Card className="p-5">
            <p className="text-sm font-semibold">Summary</p>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-emerald-50 p-3">
                <p className="text-2xl font-semibold text-emerald-700 tabular">{counts.positive}</p>
                <p className="text-xs text-emerald-800">Positive signals</p>
              </div>
              <div className="rounded-lg bg-amber-50 p-3">
                <p className="text-2xl font-semibold text-amber-700 tabular">{counts.attention}</p>
                <p className="text-xs text-amber-800">Need attention</p>
              </div>
            </div>
          </Card>
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <p className="flex items-center gap-2 text-sm font-semibold">
                <Cpu className="size-4 text-brand-600" />
                Insight engine
              </p>
              <Badge tone="brand">{provider.id}</Badge>
            </div>
            <p className="mt-2 text-sm text-ink">{provider.label}</p>
            <p className="mt-1 text-xs leading-relaxed text-muted">{provider.description}</p>
            <div className="mt-4 flex gap-2 rounded-lg bg-canvas p-3 text-xs leading-relaxed text-muted">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-brand-600" />
              Every figure is computed from the filtered dataset. The provider interface is LLM-ready: set
              NEXT_PUBLIC_INSIGHTS_PROVIDER=llm and implement /api/insights to add narrative generation.
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
