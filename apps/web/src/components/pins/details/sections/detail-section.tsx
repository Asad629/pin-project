import { SectionCard } from "@/components/shared/cards/section-card";
import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface DetailSectionProps {
  title: string | ReactNode;
  count?: number;
  action?: ReactNode;
  headerClassName?: string;
  children: ReactNode;
  hideWhenEmpty?: boolean;
}

export function DetailSection({
  title,
  count,
  action,
  headerClassName,
  children,
  hideWhenEmpty = false,
}: DetailSectionProps) {
  if (hideWhenEmpty && !children) {
    return null;
  }

  return (
    <SectionCard>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          {typeof title === "string" ? (
            <span
              className={cn(
                "text-sm font-medium text-foreground",
                headerClassName,
              )}
            >
              {title}
              {count !== undefined && count > 0 && (
                <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-muted text-xs">
                  {count}
                </span>
              )}
            </span>
          ) : (
            <div
              className={cn(
                "text-sm font-medium text-foreground",
                headerClassName,
              )}
            >
              {title}
            </div>
          )}
        </div>
        {action && <div>{action}</div>}
      </div>
      {children}
    </SectionCard>
  );
}
