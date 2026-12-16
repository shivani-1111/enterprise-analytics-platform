import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface TextFieldProps extends Omit<ComponentProps<"input">, "id"> {
  label: string;
  error?: string;
  hint?: ReactNode;
  /** Rendered inside the input on the right, e.g. a show/hide password toggle. */
  trailing?: ReactNode;
  labelAction?: ReactNode;
}

export function TextField({ label, error, hint, trailing, labelAction, className, "aria-describedby": extraDescribedBy, ...props }: TextFieldProps) {
  const id = useId();
  const describedBy = [error ? `${id}-error` : hint ? `${id}-hint` : undefined, extraDescribedBy].filter(Boolean).join(" ") || undefined;
  return (
    <div className={className}>
      <div className="mb-1.5 flex items-center justify-between">
        <label htmlFor={id} className="text-sm font-medium text-ink">
          {label}
        </label>
        {labelAction}
      </div>
      <div className="relative">
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            "h-10 w-full rounded-lg border bg-white px-3 text-sm text-ink shadow-sm transition-colors placeholder:text-gray-400 focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-muted",
            error ? "border-red-300 focus:border-red-400 focus:ring-red-100" : "border-line focus:border-brand-400 focus:ring-brand-100",
            trailing ? "pr-10" : undefined,
          )}
          {...props}
        />
        {trailing && <div className="absolute inset-y-0 right-0 flex items-center pr-1.5">{trailing}</div>}
      </div>
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-red-600">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="mt-1.5 text-xs text-muted">
            {hint}
          </p>
        )
      )}
    </div>
  );
}
