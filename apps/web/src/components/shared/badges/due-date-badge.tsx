"use client";

import type { DueDateStatusType } from "@/lib/due-date-utils";
import { getDueDateStatus } from "@/lib/due-date-utils";
import { cn } from "@/lib/utils";

const styleMap: Record<DueDateStatusType, string> = {
  OVERDUE: "bg-red-500/10 text-red-600 dark:text-red-400",
  DUE_TODAY: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
  DUE_TOMORROW: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  DUE_SOON: "bg-green-500/10 text-green-600 dark:text-green-400",
  DUE_LATER: "bg-green-500/10 text-green-600 dark:text-green-400",
};

interface DueDateBadgeProps {
  dueDateTime: string | null | undefined;
  isCompleted?: boolean;
  isCancelled?: boolean;
  timezone?: string;
  className?: string;
}

export function DueDateBadge({
  dueDateTime,
  isCompleted = false,
  isCancelled = false,
  timezone,
  className,
}: DueDateBadgeProps) {
  if (isCompleted || isCancelled) return null;

  const status = getDueDateStatus(dueDateTime, timezone);
  if (!status) {
    return (
      <span className={cn("text-xs text-muted-foreground", className)}>
        Not set
      </span>
    );
  }

  return (
    <span
      className={cn(
        "inline-flex items-center text-xs font-medium px-2 py-0.5 rounded-md",
        styleMap[status.type],
        className,
      )}
    >
      {status.label}
    </span>
  );
}
