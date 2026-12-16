"use client";

import { useId } from "react";
import { Area, Bar, CartesianGrid, ComposedChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { TimeSeriesPoint } from "@/types";
import { formatCompactNumber, formatNumber } from "@/lib/format";
import { CHART } from "./chart-theme";
import { ChartTooltip } from "./chart-tooltip";

export function CustomerGrowthChart({ data }: { data: TimeSeriesPoint[] }) {
  const gradientId = `customers-${useId().replace(/:/g, "")}`;
  return (
    <ResponsiveContainer width="100%" height="100%">
      <ComposedChart data={data} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={CHART.primary} stopOpacity={0.18} />
            <stop offset="100%" stopColor={CHART.primary} stopOpacity={0.01} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke={CHART.grid} strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="label" tick={CHART.axis} tickLine={false} axisLine={false} minTickGap={24} dy={6} />
        <YAxis yAxisId="total" tick={CHART.axis} tickLine={false} axisLine={false} tickFormatter={formatCompactNumber} width={44} />
        <YAxis yAxisId="new" orientation="right" tick={CHART.axis} tickLine={false} axisLine={false} width={36} allowDecimals={false} />
        <Tooltip cursor={{ fill: "#F2F6F5" }} content={<ChartTooltip valueFormatter={(v) => formatNumber(v)} />} />
        <Bar yAxisId="new" dataKey="newCustomers" name="New customers" fill={CHART.primarySoft} radius={[3, 3, 0, 0]} maxBarSize={18} />
        <Area
          yAxisId="total"
          type="monotone"
          dataKey="totalCustomers"
          name="Total customers"
          stroke={CHART.primary}
          strokeWidth={2.25}
          fill={`url(#${gradientId})`}
          activeDot={{ r: 4.5, strokeWidth: 2, stroke: "#fff" }}
        />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
