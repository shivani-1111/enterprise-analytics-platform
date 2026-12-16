"use client";

import Link from "next/link";
import { ArrowRight, RefreshCw, Sparkles } from "lucide-react";
import { useInsights } from "@/hooks/use-insights";
import { Card, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { InsightsList } from "@/components/dashboard/insights-list";
import { cn } from "@/lib/utils";

/** Compact insights card for the overview; the full list lives on /insights. */
export function InsightsPanel({ className }: { className?: string }) {
  const { insights, status, refresh, error } = useInsights();
  return (
    <Card className={cn("flex flex-col", className)}>
      <CardHeader
        title="AI insights"
        description="Generated from the current selection"
        action={
          <Button variant="ghost" size="icon" onClick={refresh} aria-label="Regenerate insights" disabled={status === "loading"}>
            <RefreshCw className={cn(status === "loading" && "animate-spin")} />
          </Button>
        }
      />
      <div className="flex-1 px-5 pt-4 pb-2">
        {status === "error" ? (
          <p className="text-sm text-red-700">{error}</p>
        ) : (
          <InsightsList insights={insights} loading={status === "loading"} limit={4} />
        )}
      </div>
      <Link
        href="/insights"
        className="flex items-center justify-between border-t border-line px-5 py-3 text-xs font-medium text-brand-700 hover:bg-brand-50/50"
      >
        <span className="flex items-center gap-1.5">
          <Sparkles className="size-3.5" />
          View all {insights.length > 0 ? insights.length : ""} insights
        </span>
        <ArrowRight className="size-3.5" />
      </Link>
    </Card>
  );
}
