"use client";

import { UserAvatar } from "@/components/shared/avatars/user-avatar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  formatDurationFromHours,
  formatTrendChange,
  getTrendColor,
} from "@/lib/analytics-utils";
import { cn, getFullName } from "@/lib/utils";
import type {
  AnalyticsData,
  RecurringAnalyticsData,
  TopPerformer,
} from "@pin/contracts/analytics";
import { Minus, TrendingDown, TrendingUp, Trophy } from "lucide-react";
import Link from "next/link";
import { CompletionRadialChart } from "./charts/completion-radial-chart";
import { CreatedVsCompletedChart } from "./charts/created-vs-completed-chart";
import type { TimeSeriesDataPoint } from "./hooks/use-analytics-timeseries";

interface AnalyticsOverviewSectionProps {
  analytics: AnalyticsData | RecurringAnalyticsData;
  isRecurring: boolean;
  timeseriesData: TimeSeriesDataPoint[];
}

export function AnalyticsOverviewSection({
  analytics,
  isRecurring,
  timeseriesData,
}: AnalyticsOverviewSectionProps) {
  const overview = analytics.overview;

  return (
    <div className="space-y-6">
      {isRecurring ? (
        <RecurringHero
          overview={overview as RecurringAnalyticsData["overview"]}
        />
      ) : (
        <SingleInstanceHero
          overview={overview as AnalyticsData["overview"]}
          reassignmentRate={analytics.reassignmentRate}
        />
      )}

      <div className="rounded-xl border border-border/60 bg-surface p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-[11px] font-semibold text-muted-foreground/80 uppercase tracking-widest">
            Created vs Completed
          </h3>
        </div>
        <CreatedVsCompletedChart data={timeseriesData} />
      </div>
    </div>
  );
}

function SingleInstanceHero({
  overview,
  reassignmentRate,
}: {
  overview: AnalyticsData["overview"];
  reassignmentRate: number;
}) {
  return (
    <div className="rounded-xl border border-border/60 bg-surface overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-[auto_1fr] gap-0">
        <div className="flex items-center justify-center px-8 py-6 border-b lg:border-b-0 lg:border-r border-border/40 bg-gradient-to-b lg:bg-gradient-to-r from-muted/30 to-transparent">
          <CompletionRadialChart
            value={overview.completionRate}
            label="Completion Rate"
            size="lg"
          />
        </div>

        <div className="p-5 flex">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 flex-1">
            <MetricPill
              label="Pins Created"
              description="Total number of pins created in the selected time period"
              value={overview.totalPins.toString()}
              trend={overview.trends?.totalPins}
              trendMetric="totalPins"
            />
            <MetricPill
              label="Urgent"
              description="Pins flagged as urgent that require immediate attention"
              value={overview.urgentPins.toString()}
              valueClass={
                overview.urgentPins > 0
                  ? "text-red-600 dark:text-red-400"
                  : undefined
              }
              trend={overview.trends?.urgentPins}
              trendMetric="urgentPins"
            />
            <MetricPill
              label="Overdue"
              description="Pins that have been overdue at any point past their due date"
              value={overview.overduePins.toString()}
              valueClass={
                overview.overduePins > 0
                  ? "text-red-600 dark:text-red-400"
                  : "text-emerald-600 dark:text-emerald-400"
              }
              trend={overview.trends?.overduePins}
              trendMetric="overduePins"
            />
            <MetricPill
              label="Avg Resolution"
              description="Average time from pin creation to completion"
              value={formatDurationFromHours(overview.avgCompletionTimeHours)}
              trend={overview.trends?.avgCompletionTimeHours}
              trendMetric="avgCompletionTimeHours"
            />
            <MetricPill
              label="Avg Work Time"
              description="Average active work time logged on completed pins"
              value={formatDurationFromHours(overview.avgWorkDurationHours)}
              trend={overview.trends?.avgWorkDurationHours}
              trendMetric="avgWorkDurationHours"
            />
            <MetricPill
              label="Reassignment"
              description="Percentage of pins that were reassigned to a different person"
              value={`${reassignmentRate}%`}
              valueClass={cn(
                reassignmentRate > 50
                  ? "text-red-600 dark:text-red-400"
                  : reassignmentRate > 20
                    ? "text-amber-600 dark:text-amber-400"
                    : undefined,
              )}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function RecurringHero({
  overview,
}: {
  overview: RecurringAnalyticsData["overview"];
}) {
  return (
    <div className="rounded-xl border border-border/60 bg-surface overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-[auto_auto_1fr] gap-0">
        <div className="flex items-center justify-center px-8 py-6 border-b lg:border-b-0 lg:border-r border-border/40 bg-gradient-to-b lg:bg-gradient-to-r from-muted/30 to-transparent">
          <CompletionRadialChart
            value={overview.completionRate}
            label="Completion"
            size="lg"
          />
        </div>
        <div className="flex items-center justify-center px-8 py-6 border-b lg:border-b-0 lg:border-r border-border/40 bg-gradient-to-b lg:bg-gradient-to-r from-muted/20 to-transparent">
          <CompletionRadialChart
            value={overview.onTimeRate}
            label="On-Time Rate"
            size="lg"
          />
        </div>

        <div className="p-5 flex">
          <div className="grid grid-cols-2 gap-3 flex-1">
            <MetricPill
              label="Total Instances"
              description="Total recurring pin instances generated in this period"
              value={overview.totalPins.toString()}
              trend={overview.trends?.totalPins}
              trendMetric="totalPins"
            />
            <MetricPill
              label="Overdue"
              description="Recurring instances that were completed past their due date"
              value={overview.overduePins.toString()}
              valueClass={
                overview.overduePins > 0
                  ? "text-red-600 dark:text-red-400"
                  : "text-emerald-600 dark:text-emerald-400"
              }
              trend={overview.trends?.overduePins}
              trendMetric="overduePins"
            />
            <MetricPill
              label="Avg Work Time"
              description="Average active work time logged on completed recurring instances"
              value={formatDurationFromHours(overview.avgWorkDurationHours)}
              trend={overview.trends?.avgWorkDurationHours}
              trendMetric="avgWorkDurationHours"
            />
            <MetricPill
              label="Missed"
              description="Recurring instances that were never completed within their frequency window"
              value={overview.missedPins.toString()}
              valueClass={
                overview.missedPins > 0
                  ? "text-red-600 dark:text-red-400"
                  : "text-emerald-600 dark:text-emerald-400"
              }
              trend={overview.trends?.missedPins}
              trendMetric="missedPins"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

interface TrendData {
  change: number;
  absoluteChange?: number;
  period: string;
}

interface MetricPillProps {
  label: string;
  description?: string;
  value: string;
  valueClass?: string;
  trend?: TrendData;
  trendMetric?: string;
}

function MetricPill({
  label,
  description,
  value,
  valueClass,
  trend,
  trendMetric,
}: MetricPillProps) {
  return (
    <div className="rounded-lg border border-border/40 bg-muted/20 px-3.5 py-3 transition-all hover:bg-muted/40 flex flex-col justify-between">
      {description ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <p className="text-[10px] font-semibold text-muted-foreground/70 uppercase tracking-[0.06em] leading-none mb-2 cursor-default border-b border-dashed border-muted-foreground/30 w-fit">
              {label}
            </p>
          </TooltipTrigger>
          <TooltipContent side="top" className="max-w-56 text-xs">
            {description}
          </TooltipContent>
        </Tooltip>
      ) : (
        <p className="text-[10px] font-semibold text-muted-foreground/70 uppercase tracking-[0.06em] leading-none mb-2">
          {label}
        </p>
      )}
      <div className="flex items-end justify-between gap-2">
        <p
          className={cn(
            "text-xl font-bold tabular-nums leading-none tracking-tight",
            valueClass || "text-foreground",
          )}
        >
          {value}
        </p>
        {trend && (
          <div
            className={cn(
              "flex items-center gap-0.5 text-[10px] font-semibold rounded-full px-1.5 py-0.5",
              trend.change > 0
                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                : trend.change < 0
                  ? "bg-red-500/10 text-red-600 dark:text-red-400"
                  : "bg-muted text-muted-foreground",
              getTrendColor(trend.change, trendMetric || ""),
            )}
          >
            {trend.change > 0 ? (
              <TrendingUp className="h-3 w-3" />
            ) : trend.change < 0 ? (
              <TrendingDown className="h-3 w-3" />
            ) : (
              <Minus className="h-3 w-3" />
            )}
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
    </div>
  );
}

export function TopPerformersSection({
  performers,
}: {
  performers: TopPerformer[];
}) {
  if (!performers.length) return null;

  return (
    <div className="rounded-xl border border-border/60 bg-surface p-5">
      <div className="flex items-center gap-2 mb-5">
        <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-amber-500/10">
          <Trophy className="h-3.5 w-3.5 text-amber-500" />
        </div>
        <h3 className="text-[11px] font-semibold text-muted-foreground/80 uppercase tracking-widest">
          Top Performers
        </h3>
      </div>
      <div className="space-y-1">
        {performers.slice(0, 5).map((performer, index) => (
          <Link
            key={performer.user.id}
            href={`/users/${performer.user.id}`}
            className="block group"
          >
            <div className="flex items-center gap-3 rounded-lg px-3 py-2.5 -mx-1 transition-all hover:bg-muted/30">
              <span className="w-4 text-center text-xs font-semibold text-foreground shrink-0 tabular-nums">
                {index + 1}
              </span>
              <UserAvatar user={performer.user} size={32} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-foreground truncate group-hover:underline decoration-foreground/20 underline-offset-2">
                  {getFullName(performer.user)}
                </p>
                <p className="text-[10px] text-muted-foreground/60 truncate">
                  {performer.user.departments?.[0]?.name || "No Department"}
                </p>
              </div>
              <div className="flex items-center text-xs shrink-0">
                <div className="w-14 text-right">
                  <p className="font-bold text-foreground tabular-nums">
                    {performer.completedPins}
                  </p>
                  <p className="text-[9px] text-muted-foreground/50">
                    completed
                  </p>
                </div>
                <div className="w-px h-6 bg-border/40 mx-3" />
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="w-16 text-right cursor-default">
                      <p className="font-bold text-foreground tabular-nums">
                        {formatDurationFromHours(
                          performer.avgCompletionTimeHours,
                        )}
                      </p>
                      <p className="text-[9px] text-muted-foreground/50">
                        resolution
                      </p>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="text-xs">
                    Avg time from creation to completion
                  </TooltipContent>
                </Tooltip>
                <div className="w-px h-6 bg-border/40 mx-3" />
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="w-16 text-right cursor-default">
                      <p className="font-bold text-foreground tabular-nums">
                        {formatDurationFromHours(
                          performer.avgWorkDurationHours,
                        )}
                      </p>
                      <p className="text-[9px] text-muted-foreground/50">
                        work time
                      </p>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="text-xs">
                    Avg active work time logged
                  </TooltipContent>
                </Tooltip>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
