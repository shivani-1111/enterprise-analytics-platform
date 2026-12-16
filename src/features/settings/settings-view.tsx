"use client";

import { useState } from "react";
import { PanelLeftClose, Trash2 } from "lucide-react";
import type { DateRangePreset } from "@/types";
import { useDashboard } from "@/context/dashboard-context";
import { RANGE_OPTIONS } from "@/lib/analytics";
import { Card, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { cn } from "@/lib/utils";

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn("relative h-6 w-11 shrink-0 rounded-full transition-colors", checked ? "bg-brand-600" : "bg-gray-300")}
    >
      <span className={cn("absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition-transform", checked && "translate-x-5")} />
    </button>
  );
}

function Row({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-sm font-medium">{title}</p>
        <p className="mt-0.5 text-xs text-muted">{description}</p>
      </div>
      {children}
    </div>
  );
}

export function SettingsView() {
  const { prefs, setSidebarCollapsed, filters, setFilters, clearLocalData } = useDashboard();
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="max-w-5xl space-y-6">
      <Card>
        <CardHeader title="Workspace" description="Preferences are saved in this browser" />
        <div className="divide-y divide-line p-5">
          <Row title="Default date range" description="Applied to every dashboard and remembered between visits.">
            <Select
              aria-label="Default date range"
              value={filters.range}
              onChange={(e) => setFilters({ range: e.target.value as DateRangePreset })}
              className="w-48"
            >
              {RANGE_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
          </Row>
          <Row title="Collapse sidebar" description="Show icons only in the desktop navigation.">
            <div className="flex items-center gap-2 text-muted">
              <PanelLeftClose className="size-4" />
              <Toggle checked={prefs.sidebarCollapsed} onChange={setSidebarCollapsed} label="Collapse sidebar" />
            </div>
          </Row>
        </div>
      </Card>

      <Card className="border-red-200">
        <CardHeader title="Data" description="Uploaded datasets are stored locally, never sent to a server" />
        <div className="p-5">
          <Row
            title="Clear local data"
            description="Removes uploaded datasets, saved filters and preferences, then restores the demo dataset."
          >
            {confirming ? (
              <div className="flex gap-2">
                <Button size="sm" onClick={() => setConfirming(false)}>
                  Cancel
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => {
                    clearLocalData();
                    setConfirming(false);
                  }}
                >
                  Confirm clear
                </Button>
              </div>
            ) : (
              <Button size="sm" variant="danger" onClick={() => setConfirming(true)}>
                <Trash2 />
                Clear data
              </Button>
            )}
          </Row>
        </div>
      </Card>
    </div>
  );
}
