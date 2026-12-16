import type { ReactNode } from "react";
import { CircleAlert, CircleCheck, Info } from "lucide-react";
import { cn } from "@/lib/utils";

export type Notice = { tone: "success" | "info" | "error"; text: ReactNode } | null;

const STYLES = {
  success: { icon: CircleCheck, className: "border-emerald-200 bg-emerald-50 text-emerald-800" },
  info: { icon: Info, className: "border-sky-200 bg-sky-50 text-sky-800" },
  error: { icon: CircleAlert, className: "border-red-200 bg-red-50 text-red-800" },
} as const;

export function NoticeBanner({ notice }: { notice: NonNullable<Notice> }) {
  const { icon: Icon, className } = STYLES[notice.tone];
  return (
    <div
      role={notice.tone === "error" ? "alert" : "status"}
      className={cn("mt-5 flex items-start gap-2.5 rounded-lg border px-3.5 py-3 text-sm", className)}
    >
      <Icon className="mt-0.5 size-4 shrink-0" />
      <div>{notice.text}</div>
    </div>
  );
}
