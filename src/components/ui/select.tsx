import type { ComponentProps, ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface SelectProps extends ComponentProps<"select"> {
  icon?: ReactNode;
}

/** Native select for accessibility and mobile UX, styled to match the design system. */
export function Select({ icon, className, children, ...props }: SelectProps) {
  return (
    <div className={cn("relative inline-flex items-center", className)}>
      {icon && <span className="pointer-events-none absolute left-3 text-muted [&_svg]:size-4">{icon}</span>}
      <select
        className={cn(
          "h-9 w-full cursor-pointer appearance-none rounded-lg border border-line bg-white pr-9 text-sm font-medium text-ink shadow-sm transition-colors hover:bg-gray-50 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100",
          icon ? "pl-9" : "pl-3",
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 size-4 text-muted" aria-hidden />
    </div>
  );
}
