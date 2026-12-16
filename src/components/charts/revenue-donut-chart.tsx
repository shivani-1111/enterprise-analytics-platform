"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import type { CategoryStat } from "@/types";
import { formatCompactCurrency, formatCurrency, formatPercent } from "@/lib/format";
import { colorForIndex } from "./chart-theme";
import { ChartTooltip } from "./chart-tooltip";

export function RevenueDonutChart({ data }: { data: CategoryStat[] }) {
  const total = data.reduce((sum, d) => sum + d.revenue, 0);
  const slices = data.filter((d) => d.revenue > 0);

  return (
    <div className="flex h-full flex-col gap-4 sm:flex-row sm:items-center">
      <div className="relative h-[180px] shrink-0 sm:h-full sm:w-1/2">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip
              content={
                <ChartTooltip
                  valueFormatter={(v) => `${formatCurrency(v)} · ${formatPercent(total ? (v / total) * 100 : 0)}`}
                />
              }
            />
            <Pie
              data={slices}
              dataKey="revenue"
              nameKey="category"
              innerRadius="64%"
              outerRadius="92%"
              paddingAngle={1.5}
              stroke="#fff"
              strokeWidth={2}
              isAnimationActive={false}
            >
              {slices.map((d, i) => (
                <Cell key={d.category} fill={colorForIndex(i)} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[11px] font-medium tracking-wide text-muted uppercase">Total</span>
          <span className="text-lg font-semibold text-ink tabular">{formatCompactCurrency(total)}</span>
        </div>
      </div>
      <ul className="flex-1 space-y-2 overflow-y-auto text-sm">
        {slices.map((d, i) => (
          <li key={d.category} className="flex items-center gap-2.5">
            <span className="size-2.5 shrink-0 rounded-sm" style={{ backgroundColor: colorForIndex(i) }} aria-hidden />
            <span className="min-w-0 flex-1 truncate text-ink">{d.category}</span>
            <span className="text-xs text-muted tabular">{formatCompactCurrency(d.revenue)}</span>
            <span className="w-12 text-right text-xs font-semibold text-ink tabular">{formatPercent(d.share)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
