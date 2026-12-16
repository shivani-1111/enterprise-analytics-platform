interface TooltipEntry {
  name?: string | number;
  value?: unknown;
  color?: string;
  dataKey?: unknown;
}

interface ChartTooltipProps {
  /** Injected by Recharts. */
  active?: boolean;
  payload?: ReadonlyArray<TooltipEntry>;
  label?: string | number;
  /** Supplied by the chart. */
  valueFormatter?: (value: number, name: string) => string;
  labelFormatter?: (label: string) => string;
}

export function ChartTooltip({ active, payload, label, valueFormatter, labelFormatter }: ChartTooltipProps) {
  if (!active || !payload?.length) return null;
  const title = label !== undefined ? String(label) : String(payload[0].name ?? "");
  return (
    <div className="min-w-[160px] rounded-lg border border-line bg-white px-3 py-2.5 text-xs shadow-pop">
      <p className="mb-1.5 font-medium text-ink">{labelFormatter ? labelFormatter(title) : title}</p>
      <ul className="space-y-1">
        {payload.map((entry, i) => {
          const value = typeof entry.value === "number" ? entry.value : Number(entry.value);
          const name = String(entry.name ?? "");
          return (
            <li key={`${name}-${i}`} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 text-muted">
                <span className="size-2 rounded-full" style={{ backgroundColor: entry.color }} aria-hidden />
                {name}
              </span>
              <span className="font-semibold text-ink tabular">
                {valueFormatter ? valueFormatter(value, name) : value.toLocaleString()}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
