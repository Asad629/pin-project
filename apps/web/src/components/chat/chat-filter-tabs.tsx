"use client";

import { cn } from "@/lib/utils";

export type ChatFilterType = "all" | "direct" | "group" | "pins" | "incidents";

interface ChatFilterTabsProps {
  selectedFilter: ChatFilterType;
  onFilterChange: (filter: ChatFilterType) => void;
  unreadByType: Record<ChatFilterType, boolean>;
  hasIncidentAccess?: boolean;
}

const FILTERS: {
  key: ChatFilterType;
  label: string;
  requiresIncidentAccess?: boolean;
}[] = [
  { key: "all", label: "All" },
  { key: "direct", label: "Direct" },
  { key: "group", label: "Group" },
  { key: "pins", label: "Pins" },
  { key: "incidents", label: "Incidents", requiresIncidentAccess: true },
];

export function ChatFilterTabs({
  selectedFilter,
  onFilterChange,
  unreadByType,
  hasIncidentAccess,
}: ChatFilterTabsProps) {
  const visibleFilters = FILTERS.filter(
    (f) => !f.requiresIncidentAccess || hasIncidentAccess,
  );

  return (
    <div className="flex gap-1.5 px-4 pt-2 pb-4 bg-surface border-b">
      {visibleFilters.map(({ key, label }) => {
        const isSelected = selectedFilter === key;
        const hasUnread = unreadByType[key];

        return (
          <div key={key} className="relative flex-1">
            <button
              onClick={() => onFilterChange(key)}
              className={cn(
                "flex items-center justify-center w-full px-3 py-1.5 rounded-lg border text-[13px] font-semibold transition-colors whitespace-nowrap",
                isSelected
                  ? "bg-foreground text-background border-foreground"
                  : "bg-muted text-foreground border-border hover:bg-surface-alt",
              )}
            >
              {label}
            </button>
            {hasUnread && (
              <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-red-500 pointer-events-none" />
            )}
          </div>
        );
      })}
    </div>
  );
}
