"use client";

import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { TimeSeriesPoint } from "@/types";
import { formatCompactCurrency, formatCurrency, formatNumber } from "@/lib/format";
import { CHART } from "./chart-theme";
import { ChartTooltip } from "./chart-tooltip";

export function RevenueTrendChart({ data }: { data: TimeSeriesPoint[] }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
        <CartesianGrid stroke={CHART.grid} strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="label" tick={CHART.axis} tickLine={false} axisLine={false} minTickGap={24} dy={6} />
        <YAxis tick={CHART.axis} tickLine={false} axisLine={false} tickFormatter={formatCompactCurrency} width={56} />
        {/* Hidden axis lets the tooltip show order counts without distorting the revenue scale. */}
        <YAxis yAxisId="orders" hide />
        <Tooltip
          cursor={{ stroke: CHART.cursor, strokeWidth: 2 }}
          content={<ChartTooltip valueFormatter={(v, name) => (name === "Orders" ? formatNumber(v) : formatCurrency(v))} />}
        />
        <Line
          type="monotone"
          dataKey="revenue"
          name="Revenue"
          stroke={CHART.primary}
          strokeWidth={2.25}
          dot={false}
          activeDot={{ r: 4.5, strokeWidth: 2, stroke: "#fff" }}
        />
        <Line yAxisId="orders" type="monotone" dataKey="orders" name="Orders" stroke="transparent" dot={false} activeDot={false} legendType="none" />
      </LineChart>
    </ResponsiveContainer>
  );
}
