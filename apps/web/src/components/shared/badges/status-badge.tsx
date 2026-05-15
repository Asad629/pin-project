"use client";

import { getStatusConfig } from "@/lib/constants/status";
import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = getStatusConfig(status);

  return (
    <div
      className={cn(
        "flex items-center gap-1.5 px-3 py-2 rounded-full",
        config.bg,
        className,
      )}
    >
      <span className={config.iconColor}>{config.icon}</span>
      <span className="text-xs font-medium text-foreground">
        {config.label}
      </span>
    </div>
  );
}
