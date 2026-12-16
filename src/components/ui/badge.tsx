import type { ReactNode } from "react";
import type { OrderStatus } from "@/types";
import { cn } from "@/lib/utils";

export type BadgeTone = "success" | "info" | "warning" | "danger" | "neutral" | "brand";

const TONES: Record<BadgeTone, string> = {
  success: "bg-emerald-50 text-emerald-700 ring-emerald-600/15",
  info: "bg-sky-50 text-sky-700 ring-sky-600/15",
  warning: "bg-amber-50 text-amber-800 ring-amber-600/20",
  danger: "bg-red-50 text-red-700 ring-red-600/15",
  neutral: "bg-gray-100 text-gray-700 ring-gray-500/15",
  brand: "bg-brand-50 text-brand-700 ring-brand-600/20",
};

export function Badge({ tone = "neutral", children, className }: { tone?: BadgeTone; children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium whitespace-nowrap ring-1 ring-inset",
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

const STATUS_TONE: Record<OrderStatus, BadgeTone> = {
  Completed: "success",
  Shipped: "info",
  Processing: "brand",
  Pending: "warning",
  Refunded: "neutral",
  Cancelled: "danger",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <Badge tone={STATUS_TONE[status]}>
      <span className="size-1.5 rounded-full bg-current opacity-70" aria-hidden />
      {status}
    </Badge>
  );
}
