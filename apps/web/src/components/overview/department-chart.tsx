"use client";

import { CompletionRadialChart } from "@/components/analytics/charts/completion-radial-chart";
import { DepartmentIcon } from "@/components/shared/avatars/department-icon";
import { Skeleton } from "@/components/ui/skeleton";
import Colors from "@/lib/colors";
import { cn } from "@/lib/utils";
import type { DepartmentMetrics } from "@pin/contracts/analytics";

interface DepartmentChartProps {
  departments: DepartmentMetrics[];
  isLoading: boolean;
}

function formatHours(hours: number): string {
  if (hours < 1) return `${Math.round(hours * 60)}m`;
  return hours % 1 === 0 ? `${hours}h` : `${hours.toFixed(1)}h`;
}

function DepartmentCard({ dept }: { dept: DepartmentMetrics }) {
  const color = dept.color || Colors.gray.dark;

  return (
    <div className="rounded-xl border border-border/60 bg-surface overflow-hidden">
      <div className="h-1" style={{ backgroundColor: color }} />
      <div className="p-4">
        <div className="flex items-center gap-2.5 mb-4">
          <DepartmentIcon
            department={{
              id: dept.id,
              name: dept.name,
              color,
              icon: dept.icon || "",
              createdAt: "",
              tenantId: "",
            }}
            containerSize={24}
            size={12}
          />
          <p className="text-sm font-semibold text-foreground truncate">
            {dept.name}
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="shrink-0">
            <CompletionRadialChart
              value={dept.completionRate}
              label="Completed"
              sublabel={`${dept.completedPins}/${dept.totalPins}`}
              size="sm"
            />
          </div>

          <div className="flex-1 space-y-2.5">
            <MiniMetric label="Total Pins" value={dept.totalPins.toString()} />
            <MiniMetric
              label="Avg Resolution"
              value={formatHours(dept.avgResolutionTimeHours)}
            />
            <MiniMetric
              label="Avg Work Time"
              value={formatHours(dept.avgWorkDurationHours)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function MiniMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[10px] font-medium text-muted-foreground/70 uppercase tracking-wide">
        {label}
      </span>
      <span className="text-sm font-bold tabular-nums text-foreground">
        {value}
      </span>
    </div>
  );
}

export function DepartmentChart({
  departments,
  isLoading,
}: DepartmentChartProps) {
  if (isLoading) {
    return (
      <div className="p-6">
        <Skeleton className="h-5 w-48 mb-6" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-45 w-full rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!departments.length) return null;

  const data = departments
    .slice()
    .sort((a, b) => b.completionRate - a.completionRate);

  return (
    <div className="p-6">
      <h2 className="text-[11px] font-semibold text-muted-foreground/80 uppercase tracking-widest mb-4">
        Department Performance
      </h2>
      <div
        className={cn(
          "grid gap-4",
          data.length === 1
            ? "grid-cols-1 max-w-sm"
            : data.length === 2
              ? "grid-cols-1 md:grid-cols-2"
              : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
        )}
      >
        {data.map((dept) => (
          <DepartmentCard key={dept.id} dept={dept} />
        ))}
      </div>
    </div>
  );
}
