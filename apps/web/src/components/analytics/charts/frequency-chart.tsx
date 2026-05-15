"use client";

import { formatDurationFromHours } from "@/lib/analytics-utils";
import { cn } from "@/lib/utils";
import type { FrequencyBreakdownItem } from "@pin/contracts/analytics";

const FREQUENCY_LABELS: Record<string, string> = {
  HOURLY: "Hourly",
  DAILY: "Daily",
  WEEKLY: "Weekly",
  BIWEEKLY: "Biweekly",
  MONTHLY: "Monthly",
  EVERY_3_MONTHS: "Quarterly",
  EVERY_6_MONTHS: "Semi-Annual",
  YEARLY: "Yearly",
};

const BAR_COLORS = [
  "bg-blue-500",
  "bg-cyan-500",
  "bg-teal-500",
  "bg-emerald-500",
  "bg-amber-500",
  "bg-orange-500",
  "bg-rose-500",
  "bg-violet-500",
];

interface FrequencyChartProps {
  data: FrequencyBreakdownItem[];
}

export function FrequencyChart({ data }: FrequencyChartProps) {
  if (!data.length) {
    return (
      <div className="flex items-center justify-center h-50 text-sm text-muted-foreground/60">
        No frequency data available
      </div>
    );
  }

  const maxPins = Math.max(...data.map((d) => d.pinCount), 1);

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-[auto_1fr_auto_auto_auto] gap-x-4 gap-y-3 items-center">
        <span className="text-[10px] font-semibold text-muted-foreground/50 uppercase tracking-wider">
          Frequency
        </span>
        <span className="text-[10px] font-semibold text-muted-foreground/50 uppercase tracking-wider">
          Instances
        </span>
        <span className="text-[10px] font-semibold text-muted-foreground/50 uppercase tracking-wider text-right">
          On-Time
        </span>
        <span className="text-[10px] font-semibold text-muted-foreground/50 uppercase tracking-wider text-right">
          Avg Time
        </span>
        <span className="text-[10px] font-semibold text-muted-foreground/50 uppercase tracking-wider text-right">
          Window
        </span>

        {data.map((item, index) => {
          const label = FREQUENCY_LABELS[item.frequency] || item.frequency;
          const barColor = BAR_COLORS[index % BAR_COLORS.length];
          const barWidth = (item.pinCount / maxPins) * 100;

          return (
            <div key={item.frequency} className="contents">
              <span className="text-xs font-semibold text-foreground w-20 shrink-0">
                {label}
              </span>

              <div className="flex items-center gap-2.5">
                <div className="flex-1 h-7 rounded-md bg-muted/20 overflow-hidden">
                  <div
                    className={cn("h-full rounded-md transition-all", barColor)}
                    style={{
                      width: `${Math.max(barWidth, 3)}%`,
                      opacity: 0.75,
                    }}
                  />
                </div>
                <span className="text-xs font-bold tabular-nums text-foreground w-8 text-right shrink-0">
                  {item.pinCount}
                </span>
              </div>

              <span
                className={cn(
                  "text-xs font-bold tabular-nums text-right w-12",
                  item.onTimeRate >= 80
                    ? "text-emerald-600 dark:text-emerald-400"
                    : item.onTimeRate >= 50
                      ? "text-amber-600 dark:text-amber-400"
                      : "text-red-600 dark:text-red-400",
                )}
              >
                {item.onTimeRate.toFixed(0)}%
              </span>

              <span className="text-xs font-semibold tabular-nums text-foreground text-right w-12">
                {formatDurationFromHours(item.avgCompletionTimeHours)}
              </span>

              <span className="text-xs tabular-nums text-muted-foreground/60 text-right w-12">
                {formatDurationFromHours(item.expectedWindowHours)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
