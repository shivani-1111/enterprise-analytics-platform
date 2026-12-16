"use client";

import { useCallback, useRef, useState } from "react";
import { Bell, BellOff, CircleCheck, Info, TriangleAlert } from "lucide-react";
import type { NotificationTone } from "@/types";
import { useDashboard } from "@/context/dashboard-context";
import { useClickOutside } from "@/hooks/use-click-outside";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const TONE_ICON: Record<NotificationTone, { icon: typeof Info; className: string }> = {
  info: { icon: Info, className: "bg-sky-50 text-sky-600" },
  success: { icon: CircleCheck, className: "bg-emerald-50 text-emerald-600" },
  warning: { icon: TriangleAlert, className: "bg-amber-50 text-amber-600" },
};

function timeAgo(iso: string): string {
  const seconds = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  if (seconds < 60) return "Just now";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function NotificationsMenu() {
  const { notifications, markAllRead, clearNotifications } = useDashboard();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useClickOutside(ref, close, open);
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <div ref={ref} className="relative">
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setOpen((o) => !o)}
        aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}
        aria-expanded={open}
        className="relative"
      >
        <Bell />
        {unread > 0 && (
          <span className="absolute top-1.5 right-1.5 flex size-4 items-center justify-center rounded-full bg-brand-600 text-[10px] font-semibold text-white ring-2 ring-white">
            {unread}
          </span>
        )}
      </Button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-line bg-white shadow-pop">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <p className="text-sm font-semibold">Notifications</p>
            <div className="flex gap-1">
              <Button variant="ghost" size="sm" onClick={markAllRead} disabled={unread === 0}>
                Mark all read
              </Button>
              <Button variant="ghost" size="sm" onClick={clearNotifications} disabled={notifications.length === 0}>
                Clear
              </Button>
            </div>
          </div>
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center px-4 py-10 text-center text-muted">
              <BellOff className="mb-2 size-5" />
              <p className="text-sm">You’re all caught up</p>
            </div>
          ) : (
            <ul className="max-h-96 divide-y divide-line overflow-y-auto">
              {notifications.map((n) => {
                const { icon: Icon, className } = TONE_ICON[n.tone];
                return (
                  <li key={n.id} className={cn("flex gap-3 px-4 py-3", !n.read && "bg-brand-50/40")}>
                    <span className={cn("mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full", className)}>
                      <Icon className="size-3.5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="truncate text-sm font-medium">{n.title}</p>
                        <span className="shrink-0 text-[11px] text-muted">{timeAgo(n.createdAt)}</span>
                      </div>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted">{n.description}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
