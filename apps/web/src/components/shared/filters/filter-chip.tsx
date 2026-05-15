"use client";

import { cn } from "@/lib/utils";

interface FilterChipProps {
  label: string;
  active: boolean;
  onClick: () => void;
  icon?: React.ReactNode;
  iconColor?: string;
  count?: number;
  activeClassName?: string;
}

export function FilterChip({
  label,
  active,
  onClick,
  icon,
  iconColor,
  count,
  activeClassName,
}: FilterChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md text-[13px] transition-colors font-medium",
        active
          ? activeClassName || "bg-blue-600 text-white"
          : "bg-muted text-muted-foreground hover:bg-muted/80",
      )}
    >
      {icon && (
        <span
          className={active ? "text-white" : ""}
          style={!active && iconColor ? { color: iconColor } : undefined}
        >
          {icon}
        </span>
      )}
      {label}
      {count !== undefined && count > 0 && (
        <span
          className={cn(
            "ml-0.5 px-1.5 min-w-5 h-5 flex items-center justify-center rounded-md text-xs font-semibold",
            active
              ? "bg-white/30 text-white"
              : "bg-background text-muted-foreground",
          )}
        >
          {count}
        </span>
      )}
    </button>
  );
}
