import { DollarSign, Minus, ShoppingCart, Target, TrendingDown, TrendingUp, Users, type LucideIcon } from "lucide-react";
import type { Kpi, KpiKey } from "@/types";
import { formatChange, formatMetric } from "@/lib/format";
import { Card } from "@/components/ui/card";
import { Sparkline } from "@/components/charts/sparkline";
import { cn } from "@/lib/utils";

const ICONS: Record<KpiKey, LucideIcon> = {
  revenue: DollarSign,
  orders: ShoppingCart,
  customers: Users,
  conversion: Target,
};

export function KpiCard({ kpi, comparisonLabel }: { kpi: Kpi; comparisonLabel: string | null }) {
  const Icon = ICONS[kpi.key];
  const change = kpi.changePct;
  const direction = change === null ? "none" : change > 0.05 ? "up" : change < -0.05 ? "down" : "flat";
  const TrendIcon = direction === "up" ? TrendingUp : direction === "down" ? TrendingDown : Minus;
  const trendClass =
    direction === "up"
      ? "bg-emerald-50 text-emerald-700"
      : direction === "down"
        ? "bg-red-50 text-red-700"
        : "bg-gray-100 text-gray-600";
  const sparkColor = direction === "down" ? "#C2410C" : "#176B55";

  return (
    <Card className="flex flex-col p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-muted">{kpi.label}</p>
        <span className="flex size-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
          <Icon className="size-4" />
        </span>
      </div>

      <div className="mt-3 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-2xl font-semibold tracking-tight text-ink tabular">
            {kpi.value === null ? "—" : formatMetric(kpi.value, kpi.format)}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
            {change !== null ? (
              <>
                <span className={cn("inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-semibold tabular", trendClass)}>
                  <TrendIcon className="size-3" />
                  {formatChange(change)}
                </span>
                <span className="text-muted">
                  vs {kpi.previousValue === null ? "—" : formatMetric(kpi.previousValue, kpi.format)} {comparisonLabel}
                </span>
              </>
            ) : (
              <span className="text-muted">{kpi.value === null ? "Not available" : "No comparable prior period"}</span>
            )}
          </div>
        </div>
        {kpi.value !== null && <Sparkline values={kpi.sparkline} color={sparkColor} className="h-10 w-24 shrink-0" />}
      </div>
      {kpi.note && <p className="mt-3 border-t border-line pt-2.5 text-[11px] text-muted">{kpi.note}</p>}
    </Card>
  );
}
