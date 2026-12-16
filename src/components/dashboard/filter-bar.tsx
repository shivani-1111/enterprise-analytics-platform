"use client";

import { Filter, RotateCcw, Tag, X } from "lucide-react";
import { ALL_CATEGORIES } from "@/types";
import { useDashboard } from "@/context/dashboard-context";
import { RANGE_OPTIONS } from "@/lib/analytics";
import { formatRange } from "@/lib/date";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";

export function FilterBar() {
  const { filters, setFilters, resetFilters, categories, analytics, filteredOrders } = useDashboard();
  const rangeLabel = RANGE_OPTIONS.find((o) => o.value === filters.range)?.label;
  const isFiltered = filters.category !== ALL_CATEGORIES || filters.search !== "" || filters.range !== "30d";

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-2">
        <Select
          aria-label="Category"
          icon={<Tag />}
          value={filters.category}
          onChange={(e) => setFilters({ category: e.target.value })}
          className="w-[190px]"
        >
          <option value={ALL_CATEGORIES}>All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </Select>

        {filters.category !== ALL_CATEGORIES && (
          <FilterChip label={filters.category} onRemove={() => setFilters({ category: ALL_CATEGORIES })} />
        )}
        {filters.search && <FilterChip label={`“${filters.search}”`} onRemove={() => setFilters({ search: "" })} />}
        {isFiltered && (
          <Button variant="ghost" size="sm" onClick={resetFilters}>
            <RotateCcw />
            Reset
          </Button>
        )}
      </div>

      {analytics && (
        <p className="flex items-center gap-1.5 text-xs text-muted">
          <Filter className="size-3.5" />
          <span className="tabular">
            {filteredOrders.length.toLocaleString()} orders · {rangeLabel} · {formatRange(analytics.range.start, analytics.range.end)}
          </span>
        </p>
      )}
    </div>
  );
}

function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex h-7 items-center gap-1 rounded-full border border-brand-200 bg-brand-50 pr-1 pl-2.5 text-xs font-medium text-brand-700">
      {label}
      <button type="button" onClick={onRemove} className="rounded-full p-0.5 hover:bg-brand-100" aria-label={`Remove filter ${label}`}>
        <X className="size-3" />
      </button>
    </span>
  );
}
