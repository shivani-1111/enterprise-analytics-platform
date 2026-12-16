import { LoaderCircle } from "lucide-react";
import { BrandMark } from "@/components/layout/brand-mark";

export function FullPageLoader({ label }: { label: string }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-canvas" role="status" aria-live="polite">
      <BrandMark className="size-10" />
      <p className="flex items-center gap-2 text-sm text-muted">
        <LoaderCircle className="size-4 animate-spin text-brand-600" />
        {label}
      </p>
    </div>
  );
}
