import type { ReactNode } from "react";
import { ChartNoAxesColumn } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { cn } from "@/lib/utils";

interface ChartCardProps {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  isEmpty?: boolean;
  height?: number;
  className?: string;
  children: ReactNode;
}

export function ChartCard({ title, description, action, isEmpty, height = 280, className, children }: ChartCardProps) {
  return (
    <Card className={cn("flex flex-col", className)}>
      <CardHeader title={title} description={description} action={action} />
      <div className="flex-1 px-3 pt-4 pb-4 sm:px-4" style={{ minHeight: height }}>
        {isEmpty ? (
          <EmptyState
            icon={ChartNoAxesColumn}
            title="No data for this selection"
            description="Try widening the date range or clearing filters."
            className="h-full"
          />
        ) : (
          <div style={{ height }}>{children}</div>
        )}
      </div>
    </Card>
  );
}
