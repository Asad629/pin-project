"use client";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import { ArrowRightLeft, Layers, TrendingDown, Users } from "lucide-react";
import Link from "next/link";
import { AnalyticsMetricCard } from "./analytics-metric-card";
import type { InventoryAnalyticsData } from "./hooks/use-inventory-analytics";

interface AnalyticsInventorySectionProps {
  data: InventoryAnalyticsData;
}

function formatCurrency(value: number): string {
  if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `$${(value / 1000).toFixed(1)}K`;
  return `$${value.toFixed(0)}`;
}

const ACTIVITY_ACTION_COLORS: Record<string, string> = {
  CREATED: "bg-emerald-500",
  UPDATED: "bg-blue-500",
  DELETED: "bg-red-500",
  ADJUSTED: "bg-amber-500",
};

export function AnalyticsInventorySection({
  data,
}: AnalyticsInventorySectionProps) {
  const { overview } = data;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        <AnalyticsMetricCard
          title="Total Items"
          description="Number of distinct inventory items tracked"
          value={overview.totalItems}
          valueClassName="text-foreground"
          accent="blue"
        />
        <AnalyticsMetricCard
          title="Total Quantity"
          description="Combined quantity on hand across all items"
          value={overview.totalQuantity.toLocaleString()}
          valueClassName="text-foreground"
          accent="violet"
        />
        <AnalyticsMetricCard
          title="Below Threshold"
          description="Items at or below their minimum stock level"
          value={overview.belowThreshold}
          valueClassName={cn(
            overview.belowThreshold > 0
              ? "text-red-600 dark:text-red-400"
              : "text-emerald-600 dark:text-emerald-400",
          )}
          accent={overview.belowThreshold > 0 ? "red" : "green"}
        />
        <AnalyticsMetricCard
          title="Total Value"
          description="Estimated total value of all inventory on hand"
          value={formatCurrency(overview.totalValue)}
          valueClassName="text-foreground"
          accent="green"
        />
        <AnalyticsMetricCard
          title="Categories"
          description="Number of inventory categories in use"
          value={overview.categoriesCount}
          valueClassName="text-foreground"
          accent="default"
        />
        <AnalyticsMetricCard
          title="Suppliers"
          description="Number of active suppliers across inventory"
          value={overview.suppliersCount}
          valueClassName="text-foreground"
          accent="default"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {data.categoryBreakdown.length > 0 && (
          <div className="rounded-xl border border-border/50 bg-surface p-5">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-blue-500/10">
                <Layers className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
              </div>
              <h3 className="text-[11px] font-semibold text-muted-foreground/70 uppercase tracking-[0.08em]">
                By Category
              </h3>
            </div>
            <div className="space-y-2">
              {data.categoryBreakdown.slice(0, 10).map((cat) => {
                const maxItems = data.categoryBreakdown[0]?.itemCount || 1;
                const barWidth = Math.max((cat.itemCount / maxItems) * 100, 3);
                return (
                  <Tooltip key={cat.categoryId}>
                    <TooltipTrigger asChild>
                      <div className="flex items-center gap-3 cursor-default">
                        <span className="text-xs font-medium text-foreground w-28 shrink-0 truncate">
                          {cat.categoryName}
                        </span>
                        <div className="flex-1 h-5 rounded bg-muted/30 overflow-hidden">
                          <div
                            className="h-full rounded bg-blue-500/70 transition-all"
                            style={{ width: `${barWidth}%` }}
                          />
                        </div>
                        <span className="text-xs font-bold tabular-nums w-8 text-right shrink-0">
                          {cat.itemCount}
                        </span>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent side="top" className="text-xs">
                      <p className="font-semibold">{cat.categoryName}</p>
                      <p className="text-muted-foreground mt-1 tabular-nums">
                        {cat.totalQuantity.toLocaleString()} qty ·{" "}
                        {cat.itemCount} items
                      </p>
                      {cat.belowThreshold > 0 && (
                        <p className="text-red-400 mt-0.5 tabular-nums font-semibold">
                          {cat.belowThreshold} below threshold
                        </p>
                      )}
                    </TooltipContent>
                  </Tooltip>
                );
              })}
            </div>
          </div>
        )}

        {data.departmentBreakdown.length > 0 && (
          <div className="rounded-xl border border-border/50 bg-surface p-5">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-muted/60">
                <Users className="h-3.5 w-3.5 text-muted-foreground" />
              </div>
              <h3 className="text-[11px] font-semibold text-muted-foreground/70 uppercase tracking-[0.08em]">
                By Department
              </h3>
            </div>
            <div className="space-y-2">
              {data.departmentBreakdown.map((dept) => {
                const maxItems = data.departmentBreakdown[0]?.itemCount || 1;
                const barWidth = Math.max((dept.itemCount / maxItems) * 100, 3);
                return (
                  <Tooltip key={dept.departmentId}>
                    <TooltipTrigger asChild>
                      <div className="flex items-center gap-3 cursor-default">
                        <span className="text-xs font-medium text-foreground w-28 shrink-0 truncate">
                          {dept.departmentName}
                        </span>
                        <div className="flex-1 h-5 rounded bg-muted/30 overflow-hidden">
                          <div
                            className="h-full rounded transition-all"
                            style={{
                              width: `${barWidth}%`,
                              backgroundColor:
                                dept.departmentColor ||
                                "hsl(var(--muted-foreground))",
                              opacity: 0.7,
                            }}
                          />
                        </div>
                        <span className="text-xs font-bold tabular-nums w-8 text-right shrink-0">
                          {dept.itemCount}
                        </span>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent side="top" className="text-xs">
                      <p className="font-semibold">{dept.departmentName}</p>
                      <p className="text-muted-foreground mt-1 tabular-nums">
                        {dept.totalQuantity.toLocaleString()} qty ·{" "}
                        {formatCurrency(dept.totalValue)} value
                      </p>
                      {dept.belowThreshold > 0 && (
                        <p className="text-red-400 mt-0.5 tabular-nums font-semibold">
                          {dept.belowThreshold} below threshold
                        </p>
                      )}
                    </TooltipContent>
                  </Tooltip>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {(data.lowStockItems.length > 0 || data.recentActivity.length > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {data.lowStockItems.length > 0 && (
            <div className="rounded-xl border border-red-500/15 bg-surface overflow-hidden">
              <div className="px-5 pt-5 pb-0">
                <div className="flex items-center gap-2.5 mb-4">
                  <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-red-500/10">
                    <TrendingDown className="h-3.5 w-3.5 text-red-600 dark:text-red-400" />
                  </div>
                  <h3 className="text-[11px] font-semibold text-muted-foreground/70 uppercase tracking-[0.08em]">
                    Low Stock Alerts
                  </h3>
                  <span className="ml-auto text-[11px] font-bold text-red-600 dark:text-red-400 bg-red-500/10 px-2.5 py-1 rounded-full tabular-nums leading-none">
                    {data.lowStockItems.length}
                  </span>
                </div>
              </div>
              <div className="px-2 pb-2 space-y-0.5">
                {data.lowStockItems.map((item) => {
                  const isEmpty = item.quantityOnHand === 0;

                  return (
                    <Link
                      key={item.id}
                      href={`/inventory/${item.id}`}
                      className="flex items-center gap-3 rounded-lg px-3 py-2.5 transition-all duration-150 hover:bg-red-500/[0.04] dark:hover:bg-red-500/[0.06] group/stock"
                    >
                      <div
                        className={cn(
                          "w-2 h-2 rounded-full shrink-0 ring-2 ring-offset-1 ring-offset-surface",
                          isEmpty
                            ? "bg-red-500 ring-red-500/30"
                            : "bg-amber-500 ring-amber-500/30",
                        )}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-foreground truncate group-hover/stock:underline decoration-foreground/20 underline-offset-2">
                          {item.name}
                        </p>
                        <p className="text-[10px] text-muted-foreground/50 truncate">
                          {[item.categoryName, item.departmentName]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p
                          className={cn(
                            "text-xs font-bold tabular-nums",
                            isEmpty
                              ? "text-red-600 dark:text-red-400"
                              : "text-amber-600 dark:text-amber-400",
                          )}
                        >
                          {item.quantityOnHand}/{item.minThreshold}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          {data.recentActivity.length > 0 && (
            <div className="rounded-xl border border-border/50 bg-surface overflow-hidden">
              <div className="px-5 pt-5 pb-0">
                <div className="flex items-center gap-2.5 mb-4">
                  <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-muted/60">
                    <ArrowRightLeft className="h-3.5 w-3.5 text-muted-foreground" />
                  </div>
                  <h3 className="text-[11px] font-semibold text-muted-foreground/70 uppercase tracking-[0.08em]">
                    Recent Activity
                  </h3>
                </div>
              </div>
              <div className="px-5 pb-4">
                <div className="relative">
                  <div className="absolute left-[5px] top-3 bottom-3 w-[1px] bg-border/50" />
                  <div className="space-y-0">
                    {data.recentActivity.map((activity) => (
                      <div
                        key={activity.id}
                        className="relative flex gap-4 py-2.5"
                      >
                        <div className="relative z-10 shrink-0 mt-1">
                          <div
                            className={cn(
                              "w-[11px] h-[11px] rounded-full ring-2 ring-surface",
                              ACTIVITY_ACTION_COLORS[activity.action] ||
                                "bg-muted-foreground/30",
                            )}
                          />
                        </div>
                        <div className="flex-1 min-w-0 -mt-0.5">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="text-xs text-foreground leading-snug">
                                {activity.inventoryName &&
                                activity.inventoryId ? (
                                  <Link
                                    href={`/inventory/${activity.inventoryId}`}
                                    className="font-semibold hover:underline decoration-foreground/20 underline-offset-2"
                                  >
                                    {activity.inventoryName}
                                  </Link>
                                ) : (
                                  <span className="font-semibold">
                                    {activity.inventoryName || "Unknown"}
                                  </span>
                                )}
                                {activity.updatedFieldName && (
                                  <span className="text-muted-foreground/60">
                                    {" "}
                                    &mdash; {activity.updatedFieldName}
                                    {activity.oldValue && activity.newValue ? (
                                      <>
                                        :{" "}
                                        <span className="line-through text-muted-foreground/40">
                                          {activity.oldValue}
                                        </span>{" "}
                                        <span className="text-foreground/80 font-medium">
                                          {activity.newValue}
                                        </span>
                                      </>
                                    ) : null}
                                  </span>
                                )}
                              </p>
                              {activity.performedByName && (
                                <p className="text-[10px] text-muted-foreground/40 mt-0.5">
                                  {activity.performedByName}
                                </p>
                              )}
                            </div>
                            <span className="text-[10px] text-muted-foreground/40 shrink-0 tabular-nums mt-0.5">
                              {formatDistanceToNow(
                                new Date(activity.createdAt),
                                { addSuffix: true },
                              )}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
