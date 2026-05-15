"use client";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { Activity, Package, ShieldAlert, Timer, Wrench } from "lucide-react";
import Link from "next/link";
import { CompletionRadialChart } from "./charts/completion-radial-chart";
import { EquipmentConditionChart } from "./charts/equipment-condition-chart";

import type { EquipmentAnalyticsData } from "./hooks/use-equipment-analytics";

const CONDITION_LABELS: Record<string, string> = {
  EXCELLENT: "Excellent",
  GOOD: "Good",
  POOR: "Poor",
  OUT_OF_SERVICE: "Out of Service",
};

const CONDITION_BADGE_COLORS: Record<string, string> = {
  POOR: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  OUT_OF_SERVICE: "bg-red-500/10 text-red-600 dark:text-red-400",
};

interface AnalyticsEquipmentSectionProps {
  data: EquipmentAnalyticsData;
}

export function AnalyticsEquipmentSection({
  data,
}: AnalyticsEquipmentSectionProps) {
  const { overview } = data;
  const healthScore =
    overview.total > 0
      ? Math.round(
          ((overview.excellent + overview.good) / overview.total) * 100,
        )
      : 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-border/60 bg-surface overflow-hidden">
          <div className="px-5 pt-5">
            <div className="flex items-center gap-2.5">
              <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-emerald-500/10">
                <Activity className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h3 className="text-[11px] font-semibold text-muted-foreground/70 uppercase tracking-[0.08em]">
                Equipment Overview
              </h3>
            </div>
          </div>
          <div className="flex flex-col items-center justify-center px-6 py-6 border-b border-border/40">
            <CompletionRadialChart
              value={healthScore}
              label="Fleet Health"
              sublabel={`${overview.excellent + overview.good}/${overview.total} healthy`}
              size="lg"
            />
          </div>
          <div className="grid grid-cols-2 gap-0">
            <div className="flex flex-col justify-center px-5 py-4 border-r border-border/40">
              <p className="text-[10px] font-semibold text-muted-foreground/70 uppercase tracking-[0.06em] leading-none mb-2">
                Avg Age
              </p>
              <p className="text-2xl font-bold tabular-nums leading-none tracking-tight text-foreground">
                {overview.avgAge}y
              </p>
              <p className="text-[10px] text-muted-foreground/50 mt-1.5">
                Based on purchase date
              </p>
            </div>
            <div className="flex flex-col justify-center px-5 py-4">
              <p className="text-[10px] font-semibold text-muted-foreground/70 uppercase tracking-[0.06em] leading-none mb-2">
                Approaching EOL
              </p>
              <p
                className={cn(
                  "text-2xl font-bold tabular-nums leading-none tracking-tight",
                  overview.approachingEol > 0
                    ? "text-amber-600 dark:text-amber-400"
                    : "text-foreground",
                )}
              >
                {overview.approachingEol}
              </p>
              <p className="text-[10px] text-muted-foreground/50 mt-1.5">
                Within the next 90 days
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-border/60 bg-surface p-5">
          <div className="flex items-center gap-2.5 mb-5">
            <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-blue-500/10">
              <Activity className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="text-[11px] font-semibold text-muted-foreground/70 uppercase tracking-[0.08em]">
              Condition Breakdown
            </h3>
          </div>
          <EquipmentConditionChart
            data={data.conditionBreakdown}
            total={overview.total}
          />
        </div>
      </div>

      {data.typeBreakdown.length > 0 && (
        <div className="rounded-xl border border-border/50 bg-surface p-5">
          <div className="flex items-center gap-2.5 mb-4">
            <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-violet-500/10">
              <Package className="h-3.5 w-3.5 text-violet-600 dark:text-violet-400" />
            </div>
            <h3 className="text-[11px] font-semibold text-muted-foreground/70 uppercase tracking-[0.08em]">
              By Type
            </h3>
            <span className="ml-auto text-[11px] font-medium text-muted-foreground/40 tabular-nums">
              {data.typeBreakdown.length} types
            </span>
          </div>
          <div className="space-y-2">
            {data.typeBreakdown.slice(0, 8).map((type) => {
              const maxCount = data.typeBreakdown[0]?.count || 1;
              const barWidth = Math.max((type.count / maxCount) * 100, 3);
              return (
                <div key={type.typeId} className="flex items-center gap-3">
                  <span className="text-xs font-medium text-foreground w-28 shrink-0 truncate">
                    {type.typeName}
                  </span>
                  <div className="flex-1 h-5 rounded bg-muted/30 overflow-hidden">
                    <div
                      className="h-full rounded bg-violet-500/70 transition-all"
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>
                  <span className="text-xs font-bold tabular-nums w-8 text-right shrink-0">
                    {type.count}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {data.departmentBreakdown.length > 0 && (
        <div className="rounded-xl border border-border/50 bg-surface p-5">
          <div className="flex items-center gap-2.5 mb-4">
            <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-muted/60">
              <ShieldAlert className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
            <h3 className="text-[11px] font-semibold text-muted-foreground/70 uppercase tracking-[0.08em]">
              By Department
            </h3>
          </div>
          <div className="space-y-2.5">
            {data.departmentBreakdown.map((dept) => {
              const segments = [
                {
                  key: "excellent",
                  count: dept.excellent,
                  color: "bg-emerald-500",
                },
                { key: "good", count: dept.good, color: "bg-blue-500" },
                { key: "poor", count: dept.poor, color: "bg-amber-500" },
                { key: "oos", count: dept.outOfService, color: "bg-red-500" },
              ].filter((s) => s.count > 0);

              const deptHealthPct =
                dept.total > 0
                  ? Math.round(
                      ((dept.excellent + dept.good) / dept.total) * 100,
                    )
                  : 0;

              return (
                <Tooltip key={dept.departmentId}>
                  <TooltipTrigger asChild>
                    <div className="flex items-center gap-3 cursor-default">
                      <span className="text-xs font-medium text-foreground w-28 shrink-0 truncate">
                        {dept.departmentName}
                      </span>
                      <div className="flex-1 flex h-5 rounded overflow-hidden gap-[1px]">
                        {segments.map((seg) => (
                          <div
                            key={seg.key}
                            className={cn(
                              "h-full first:rounded-l last:rounded-r",
                              seg.color,
                            )}
                            style={{
                              width: `${(seg.count / dept.total) * 100}%`,
                            }}
                          />
                        ))}
                      </div>
                      <span className="text-xs font-bold tabular-nums w-8 text-right shrink-0">
                        {dept.total}
                      </span>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="text-xs">
                    <p className="font-semibold">{dept.departmentName}</p>
                    <p className="text-muted-foreground mt-1 tabular-nums">
                      {dept.excellent} Excellent · {dept.good} Good ·{" "}
                      {dept.poor} Poor · {dept.outOfService} OOS
                    </p>
                    <p className="mt-0.5 tabular-nums">
                      Health:{" "}
                      <span
                        className={cn(
                          "font-semibold",
                          deptHealthPct >= 80
                            ? "text-emerald-600 dark:text-emerald-400"
                            : deptHealthPct >= 50
                              ? "text-amber-600 dark:text-amber-400"
                              : "text-red-600 dark:text-red-400",
                        )}
                      >
                        {deptHealthPct}%
                      </span>
                    </p>
                  </TooltipContent>
                </Tooltip>
              );
            })}
          </div>
          <div className="flex items-center gap-4 mt-4 pt-3 border-t border-border/40">
            {(
              [
                ["Excellent", "bg-emerald-500"],
                ["Good", "bg-blue-500"],
                ["Poor", "bg-amber-500"],
                ["OOS", "bg-red-500"],
              ] as const
            ).map(([label, color]) => (
              <div key={label} className="flex items-center gap-1.5">
                <span className={cn("w-2 h-2 rounded-sm", color)} />
                <span className="text-[10px] text-muted-foreground/60">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {(data.alerts.length > 0 || data.eolItems.length > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {data.alerts.length > 0 && (
            <div className="rounded-xl border border-red-500/15 bg-surface overflow-hidden">
              <div className="px-5 pt-5 pb-0">
                <div className="flex items-center gap-2.5 mb-4">
                  <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-red-500/10">
                    <Wrench className="h-3.5 w-3.5 text-red-600 dark:text-red-400" />
                  </div>
                  <h3 className="text-[11px] font-semibold text-muted-foreground/70 uppercase tracking-[0.08em]">
                    Condition Alerts
                  </h3>
                  <span className="ml-auto text-[11px] font-bold text-red-600 dark:text-red-400 bg-red-500/10 px-2.5 py-1 rounded-full tabular-nums leading-none">
                    {data.alerts.length}
                  </span>
                </div>
              </div>
              <div className="px-2 pb-2 space-y-0.5">
                {data.alerts.map((item) => (
                  <Link
                    key={item.id}
                    href={`/equipment/${item.id}`}
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 transition-all duration-150 hover:bg-red-500/[0.04] dark:hover:bg-red-500/[0.06] group/alert"
                  >
                    <div
                      className={cn(
                        "w-2 h-2 rounded-full shrink-0 ring-2 ring-offset-1 ring-offset-surface",
                        item.condition === "OUT_OF_SERVICE"
                          ? "bg-red-500 ring-red-500/30"
                          : "bg-amber-500 ring-amber-500/30",
                      )}
                    />
                    <div className="flex-1 min-w-0">
                      <span className="text-[13px] text-foreground font-medium truncate block group-hover/alert:underline decoration-foreground/20 underline-offset-2">
                        {item.name}
                      </span>
                      {(item.departmentName || item.locationName) && (
                        <span className="text-[10px] text-muted-foreground/50 truncate block">
                          {[item.departmentName, item.locationName]
                            .filter(Boolean)
                            .join(" · ")}
                        </span>
                      )}
                    </div>
                    <span
                      className={cn(
                        "text-[10px] font-semibold px-2 py-0.5 rounded-md shrink-0",
                        CONDITION_BADGE_COLORS[item.condition],
                      )}
                    >
                      {CONDITION_LABELS[item.condition]}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {data.eolItems.length > 0 && (
            <div className="rounded-xl border border-amber-500/15 bg-surface overflow-hidden">
              <div className="px-5 pt-5 pb-0">
                <div className="flex items-center gap-2.5 mb-4">
                  <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-amber-500/10">
                    <Timer className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                  </div>
                  <h3 className="text-[11px] font-semibold text-muted-foreground/70 uppercase tracking-[0.08em]">
                    Approaching End of Life
                  </h3>
                  <span className="ml-auto text-[11px] font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-full tabular-nums leading-none">
                    {data.eolItems.length}
                  </span>
                </div>
              </div>
              <div className="px-2 pb-2 space-y-0.5">
                {data.eolItems.map((item) => {
                  const urgency =
                    item.daysUntilEol <= 0
                      ? "expired"
                      : item.daysUntilEol <= 30
                        ? "critical"
                        : "warning";

                  return (
                    <Link
                      key={item.id}
                      href={`/equipment/${item.id}`}
                      className="flex items-center gap-3 rounded-lg px-3 py-2.5 transition-all duration-150 hover:bg-amber-500/[0.04] dark:hover:bg-amber-500/[0.06] group/eol"
                    >
                      <div className="flex-1 min-w-0">
                        <span className="text-[13px] text-foreground font-medium truncate block group-hover/eol:underline decoration-foreground/20 underline-offset-2">
                          {item.name}
                        </span>
                        {(item.departmentName || item.locationName) && (
                          <span className="text-[10px] text-muted-foreground/50 truncate block">
                            {[item.departmentName, item.locationName]
                              .filter(Boolean)
                              .join(" · ")}
                          </span>
                        )}
                      </div>
                      <div className="shrink-0 text-right">
                        <span
                          className={cn(
                            "text-[10px] font-semibold px-2 py-0.5 rounded-md tabular-nums",
                            urgency === "expired"
                              ? "bg-red-500/10 text-red-600 dark:text-red-400"
                              : urgency === "critical"
                                ? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                                : "bg-muted text-muted-foreground",
                          )}
                        >
                          {item.daysUntilEol <= 0
                            ? "Expired"
                            : `${item.daysUntilEol}d remaining`}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
