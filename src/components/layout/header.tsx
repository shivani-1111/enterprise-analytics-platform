"use client";

import { usePathname } from "next/navigation";
import { Calendar, Download, Menu, Search, X } from "lucide-react";
import type { DateRangePreset } from "@/types";
import { useDashboard } from "@/context/dashboard-context";
import { RANGE_OPTIONS } from "@/lib/analytics";
import { downloadCsv, ordersToCsv } from "@/lib/export";
import { findNavItem } from "@/lib/navigation";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { NotificationsMenu } from "./notifications-menu";
import { UserMenu } from "./user-menu";

function SearchField({ className }: { className?: string }) {
  const { filters, setFilters } = useDashboard();
  return (
    <div className={className}>
      <label className="relative flex items-center">
        <span className="sr-only">Search orders, customers, products</span>
        <Search className="pointer-events-none absolute left-3 size-4 text-muted" />
        <input
          type="search"
          value={filters.search}
          onChange={(e) => setFilters({ search: e.target.value })}
          placeholder="Search orders, customers, products…"
          className="h-9 w-full rounded-lg border border-line bg-canvas pr-8 pl-9 text-sm placeholder:text-gray-400 focus:border-brand-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-100 [&::-webkit-search-cancel-button]:hidden"
        />
        {filters.search && (
          <button
            type="button"
            onClick={() => setFilters({ search: "" })}
            className="absolute right-2 rounded p-0.5 text-muted hover:text-ink"
            aria-label="Clear search"
          >
            <X className="size-3.5" />
          </button>
        )}
      </label>
    </div>
  );
}

export function Header({ onOpenMobileNav }: { onOpenMobileNav: () => void }) {
  const pathname = usePathname();
  const page = findNavItem(pathname);
  const { filters, setFilters, filteredOrders, analytics, notify } = useDashboard();

  const handleExport = () => {
    if (!analytics) return;
    const filename = `insightforge-transactions-${analytics.range.start}_${analytics.range.end}.csv`;
    downloadCsv(filename, ordersToCsv(filteredOrders));
    notify("Export complete", `${filteredOrders.length.toLocaleString()} transactions exported to ${filename}.`, "success");
  };

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/75">
      <div className="mx-auto flex h-16 max-w-content items-center gap-3 px-4 sm:px-6 lg:px-8">
        <Button variant="ghost" size="icon" className="-ml-2 lg:hidden" onClick={onOpenMobileNav} aria-label="Open navigation">
          <Menu />
        </Button>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-base font-semibold tracking-tight text-ink sm:text-lg">{page.label}</h1>
          <p className="hidden truncate text-xs text-muted sm:block">{page.description}</p>
        </div>

        <SearchField className="hidden w-64 md:block xl:w-80" />

        <Select
          aria-label="Date range"
          icon={<Calendar />}
          value={filters.range}
          onChange={(e) => setFilters({ range: e.target.value as DateRangePreset })}
          className="hidden w-[168px] sm:inline-flex"
        >
          {RANGE_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </Select>

        <Button variant="primary" onClick={handleExport} disabled={filteredOrders.length === 0} className="hidden sm:inline-flex">
          <Download />
          <span className="hidden lg:inline">Export</span>
        </Button>

        <div className="flex items-center gap-1">
          <NotificationsMenu />
          <UserMenu />
        </div>
      </div>

      {/* Compact controls for small screens */}
      <div className="flex gap-2 border-t border-line px-4 py-2.5 sm:px-6 md:hidden">
        <SearchField className="flex-1" />
        <Select
          aria-label="Date range"
          value={filters.range}
          onChange={(e) => setFilters({ range: e.target.value as DateRangePreset })}
          className="w-[120px] sm:hidden"
        >
          {RANGE_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label.replace("Last ", "")}
            </option>
          ))}
        </Select>
        <Button variant="primary" size="icon" onClick={handleExport} disabled={filteredOrders.length === 0} className="sm:hidden" aria-label="Export CSV">
          <Download />
        </Button>
      </div>
    </header>
  );
}
