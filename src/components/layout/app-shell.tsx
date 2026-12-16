"use client";

import { useState, type ReactNode } from "react";
import { useDashboard } from "@/context/dashboard-context";
import { cn } from "@/lib/utils";
import { Sidebar } from "./sidebar";
import { Header } from "./header";
import { PageSkeleton } from "./page-skeleton";

export function AppShell({ children }: { children: ReactNode }) {
  const { prefs, setSidebarCollapsed, hydrated } = useDashboard();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen">
      <Sidebar
        collapsed={prefs.sidebarCollapsed}
        onToggleCollapsed={() => setSidebarCollapsed(!prefs.sidebarCollapsed)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />
      <div className={cn("flex min-h-screen flex-col transition-[padding] duration-200", prefs.sidebarCollapsed ? "lg:pl-[72px]" : "lg:pl-64")}>
        <Header onOpenMobileNav={() => setMobileOpen(true)} />
        <main className="mx-auto w-full max-w-content flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {hydrated ? children : <PageSkeleton />}
        </main>
      </div>
    </div>
  );
}
