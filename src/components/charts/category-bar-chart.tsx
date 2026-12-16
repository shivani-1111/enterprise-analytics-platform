"use client";

import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { CategoryStat } from "@/types";
import { ALL_CATEGORIES } from "@/types";
import { formatCompactCurrency, formatCurrency } from "@/lib/format";
import { CHART } from "./chart-theme";
import { ChartTooltip } from "./chart-tooltip";

interface CategoryBarChartProps {
  data: CategoryStat[];
  selected: string;
  /** Clicking a bar toggles the global category filter. */
  onSelect?: (category: string) => void;
}

export function CategoryBarChart({ data, selected, onSelect }: CategoryBarChartProps) {
  const hasSelection = selected !== ALL_CATEGORIES;
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }} barCategoryGap="28%">
        <CartesianGrid stroke={CHART.grid} strokeDasharray="3 3" horizontal={false} />
        <XAxis type="number" tick={CHART.axis} tickLine={false} axisLine={false} tickFormatter={formatCompactCurrency} />
        <YAxis type="category" dataKey="category" tick={CHART.axis} tickLine={false} axisLine={false} width={104} />
        <Tooltip cursor={{ fill: "#F2F6F5" }} content={<ChartTooltip valueFormatter={(v) => formatCurrency(v)} />} />
        <Bar
          dataKey="revenue"
          name="Revenue"
          radius={[0, 5, 5, 0]}
          maxBarSize={22}
          className={onSelect ? "cursor-pointer" : undefined}
          onClick={(entry: unknown) => {
            const category = (entry as { payload?: CategoryStat } | undefined)?.payload?.category;
            if (category && onSelect) onSelect(category);
          }}
        >
          {data.map((d) => (
            <Cell
              key={d.category}
              fill={!hasSelection || d.category === selected ? CHART.primary : CHART.primarySoft}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
