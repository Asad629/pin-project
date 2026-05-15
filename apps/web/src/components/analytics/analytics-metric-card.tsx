"use client";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { formatTrendChange, getTrendColor } from "@/lib/analytics-utils";
import { cn } from "@/lib/utils";
import { Minus, TrendingDown, TrendingUp } from "lucide-react";

function getTrendArrow(change: number) {
  if (change > 0) return <TrendingUp className="h-3.5 w-3.5" />;
  if (change < 0) return <TrendingDown className="h-3.5 w-3.5" />;
  return <Minus className="h-3.5 w-3.5" />;
}

interface TrendData {
  change: number;
  absoluteChange?: number;
  period: string;
}

interface AnalyticsMetricCardProps {
  title: string;
  description?: string;
  subtitle?: string;
  value: string | number;
  valueClassName?: string;
  trend?: TrendData;
  trendMetric?: string;
  accent?: "red" | "orange" | "green" | "blue" | "violet" | "default";
}

const ACCENT_GRADIENTS: Record<string, string> = {
  red: "from-red-500 via-rose-400 to-red-500",
  orange: "from-orange-500 via-amber-400 to-orange-500",
  green: "from-emerald-500 via-green-400 to-emerald-500",
  blue: "from-blue-500 via-sky-400 to-blue-500",
  violet: "from-violet-500 via-purple-400 to-violet-500",
  default: "from-border via-border/80 to-border",
};

export function AnalyticsMetricCard({
  title,
  description,
  subtitle,
  value,
  valueClassName,
  trend,
  trendMetric,
  accent = "default",
}: AnalyticsMetricCardProps) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-border/60 bg-surface-raised shadow-[var(--shadow-xs)] transition-all duration-300 hover:-translate-y-0.5 hover:border-border hover:shadow-[var(--shadow-sm)]">
      <div
        className={cn(
          "absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r opacity-75 transition-opacity duration-300 group-hover:opacity-100",
          ACCENT_GRADIENTS[accent],
        )}
      />
      <div className="p-5 pt-4">
        <div className="flex items-start justify-between gap-2">
          {description ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <p className="cursor-default text-[11px] font-semibold uppercase leading-none tracking-[0.12em] text-muted-foreground/70">
                  {title}
                </p>
              </TooltipTrigger>
              <TooltipContent side="top" className="max-w-56 text-xs">
                {description}
              </TooltipContent>
            </Tooltip>
          ) : (
            <p className="text-[11px] font-semibold uppercase leading-none tracking-[0.12em] text-muted-foreground/70">
              {title}
            </p>
          )}
          {trend && (
            <div
              className={cn(
                "flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)] -mt-0.5",
                trend.change > 0
                  ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                  : trend.change < 0
                    ? "bg-red-500/10 text-red-600 dark:text-red-400"
                    : "bg-muted text-muted-foreground",
                getTrendColor(trend.change, trendMetric || ""),
              )}
            >
              {getTrendArrow(trend.change)}
              <span className="tabular-nums">
                {formatTrendChange(
                  trend.change,
                  trend.absoluteChange,
                  trendMetric,
                )}
              </span>
            </div>
          )}
        </div>
        <p
          className={cn(
            "mt-3 text-[2rem] font-bold leading-none tracking-tight tabular-nums",
            valueClassName,
          )}
        >
          {value}
        </p>
        {subtitle && (
          <p className="mt-1.5 text-[11px] leading-none text-muted-foreground/55">
            {subtitle}
          </p>
        )}
        {trend && (
          <p className="mt-1.5 text-[11px] leading-none text-muted-foreground/45">
            {trend.period}
          </p>
        )}
      </div>
    </div>
  );
}
