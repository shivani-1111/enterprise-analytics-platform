import { CircleAlert, Lightbulb, TrendingDown, TrendingUp, type LucideIcon } from "lucide-react";
import type { Insight, InsightTone } from "@/types";
import { Skeleton } from "@/components/ui/feedback";
import { cn } from "@/lib/utils";

const TONES: Record<InsightTone, { icon: LucideIcon; iconClass: string; metricClass: string }> = {
  positive: { icon: TrendingUp, iconClass: "bg-emerald-50 text-emerald-600", metricClass: "text-emerald-700" },
  negative: { icon: TrendingDown, iconClass: "bg-red-50 text-red-600", metricClass: "text-red-700" },
  warning: { icon: CircleAlert, iconClass: "bg-amber-50 text-amber-600", metricClass: "text-amber-700" },
  neutral: { icon: Lightbulb, iconClass: "bg-brand-50 text-brand-600", metricClass: "text-ink" },
};

export function InsightsList({ insights, loading, limit }: { insights: Insight[]; loading: boolean; limit?: number }) {
  if (loading && insights.length === 0) {
    return (
      <ul className="space-y-4">
        {Array.from({ length: limit ?? 4 }, (_, i) => (
          <li key={i} className="flex gap-3">
            <Skeleton className="size-8 rounded-lg" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-3.5 w-2/3" />
              <Skeleton className="h-3 w-full" />
            </div>
          </li>
        ))}
      </ul>
    );
  }

  const items = limit ? insights.slice(0, limit) : insights;
  if (items.length === 0) {
    return <p className="py-6 text-center text-sm text-muted">Not enough data in this selection to generate insights.</p>;
  }

  return (
    <ul className={cn("divide-y divide-line transition-opacity", loading && "opacity-60")}>
      {items.map((insight) => {
        const { icon: Icon, iconClass, metricClass } = TONES[insight.tone];
        return (
          <li key={insight.id} className="flex gap-3 py-3.5 first:pt-0 last:pb-0">
            <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-lg", iconClass)}>
              <Icon className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-medium text-ink">{insight.title}</p>
                {insight.metric && <span className={cn("shrink-0 text-xs font-semibold tabular", metricClass)}>{insight.metric}</span>}
              </div>
              <p className="mt-0.5 text-xs leading-relaxed text-muted">{insight.detail}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
