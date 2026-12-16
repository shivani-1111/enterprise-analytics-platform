"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronsLeft, ChevronsRight, Database, X } from "lucide-react";
import { useDashboard } from "@/context/dashboard-context";
import { NAV_ITEMS } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import { BrandLogo } from "./brand-logo";

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapsed: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({ collapsed, onToggleCollapsed, mobileOpen, onCloseMobile }: SidebarProps) {
  const pathname = usePathname();
  const { dataset } = useDashboard();

  const nav = (isCollapsed: boolean) => (
    <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Main">
      {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
        const active = pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            onClick={onCloseMobile}
            title={isCollapsed ? label : undefined}
            aria-current={active ? "page" : undefined}
            className={cn(
              "group relative flex h-9 items-center gap-3 rounded-lg px-2.5 text-sm font-medium transition-colors",
              active ? "bg-brand-50 text-brand-700" : "text-muted hover:bg-gray-100 hover:text-ink",
              isCollapsed && "justify-center px-0",
            )}
          >
            {active && <span className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-brand-600" aria-hidden />}
            <Icon className={cn("size-[18px] shrink-0", active ? "text-brand-600" : "text-gray-400 group-hover:text-gray-600")} />
            {!isCollapsed && <span className="truncate">{label}</span>}
          </Link>
        );
      })}
    </nav>
  );

  const datasetCard = (
    <div className="mx-3 mb-3 rounded-lg border border-line bg-canvas p-3">
      <div className="flex items-center gap-2 text-xs font-medium text-ink">
        <Database className="size-3.5 text-brand-600" />
        Active dataset
      </div>
      <p className="mt-1 truncate text-xs text-muted" title={dataset.name}>
        {dataset.name}
      </p>
      <p className="mt-0.5 text-xs text-muted tabular">{dataset.orders.length.toLocaleString()} records</p>
    </div>
  );

  return (
    <>
      {/* Desktop */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-line bg-white transition-[width] duration-200 lg:flex",
          collapsed ? "w-[72px]" : "w-64",
        )}
      >
        <div className={cn("flex h-16 items-center gap-2.5 border-b border-line px-5", collapsed && "justify-center px-0")}>
          <BrandLogo collapsed={collapsed} />
        </div>
        {nav(collapsed)}
        {!collapsed && datasetCard}
        <button
          type="button"
          onClick={onToggleCollapsed}
          className="flex h-11 items-center justify-center gap-2 border-t border-line text-xs font-medium text-muted hover:bg-gray-50 hover:text-ink"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronsRight className="size-4" /> : (<><ChevronsLeft className="size-4" />Collapse</>)}
        </button>
      </aside>

      {/* Mobile drawer */}
      <div className={cn("fixed inset-0 z-40 lg:hidden", mobileOpen ? "" : "pointer-events-none")} aria-hidden={!mobileOpen}>
        <div
          className={cn("absolute inset-0 bg-gray-900/30 transition-opacity", mobileOpen ? "opacity-100" : "opacity-0")}
          onClick={onCloseMobile}
        />
        <aside
          className={cn(
            "absolute inset-y-0 left-0 flex w-72 flex-col bg-white shadow-pop transition-transform duration-200",
            mobileOpen ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <div className="flex h-16 items-center justify-between border-b border-line px-5">
            <BrandLogo onClick={onCloseMobile} />
            <button type="button" onClick={onCloseMobile} className="rounded-md p-1.5 text-muted hover:bg-gray-100" aria-label="Close navigation">
              <X className="size-5" />
            </button>
          </div>
          {nav(false)}
          {datasetCard}
        </aside>
      </div>
    </>
  );
}
