"use client";

import { useAnalytics } from "@/components/analytics/hooks/use-analytics";
import { useAnalyticsTimeseries } from "@/components/analytics/hooks/use-analytics-timeseries";
import { DepartmentChart } from "@/components/overview/department-chart";
import { useDepartments } from "@/components/teams/hooks/use-departments";
import { Spinner } from "@/components/ui/spinner";
import { formatDateRangeForAPI, type DateRange } from "@/lib/analytics-utils";
import { useAuthStore } from "@/lib/stores";
import { cn } from "@/lib/utils";
import type {
  AnalyticsPinType,
  DayOfWeekItem,
  PlatformBreakdownItem,
  TagItem,
} from "@pin/contracts/analytics";
import {
  BarChart3,
  Clock,
  MapPin,
  Monitor,
  QrCode,
  Smartphone,
  Tag,
  Users,
} from "lucide-react";
import { useState } from "react";
import { AnalyticsFilterControls } from "./analytics-filter-controls";
import {
  AnalyticsOverviewSection,
  TopPerformersSection,
} from "./analytics-overview-section";
import { FrequencyChart } from "./charts/frequency-chart";
import { HourlyDistributionChart } from "./charts/hourly-distribution-chart";
import { LocationHotspotsChart } from "./charts/location-hotspots-chart";

function SectionHeader({
  icon: Icon,
  label,
  iconColor,
}: {
  icon: typeof Clock;
  label: string;
  iconColor: string;
}) {
  return (
    <div className="flex items-center gap-2.5 mb-4">
      <div
        className={cn(
          "flex items-center justify-center w-7 h-7 rounded-lg",
          iconColor,
        )}
      >
        <Icon className="h-3.5 w-3.5" />
      </div>
      <h3 className="text-[11px] font-semibold text-muted-foreground/80 uppercase tracking-widest">
        {label}
      </h3>
    </div>
  );
}

function DayOfWeekSection({ data }: { data: DayOfWeekItem[] }) {
  const max = Math.max(...data.map((d) => d.count), 1);

  return (
    <div className="space-y-2">
      {data.map((day) => (
        <div key={day.day} className="flex items-center gap-3">
          <span className="text-xs font-medium text-muted-foreground w-12 shrink-0">
            {day.dayName.slice(0, 3)}
          </span>
          <div className="flex-1 h-6 rounded-md bg-muted/30 overflow-hidden">
            <div
              className="h-full rounded-md bg-indigo-500/70 transition-all"
              style={{ width: `${(day.count / max) * 100}%` }}
            />
          </div>
          <span className="text-xs font-bold tabular-nums w-8 text-right">
            {day.count}
          </span>
        </div>
      ))}
    </div>
  );
}

function PlatformSection({ data }: { data: PlatformBreakdownItem[] }) {
  if (!data.length) {
    return <p className="text-sm text-muted-foreground/60">No data</p>;
  }

  return (
    <div className="space-y-3">
      {data.map((item) => (
        <div key={item.platform} className="flex items-center gap-3">
          {item.platform === "MOBILE" ? (
            <Smartphone className="h-4 w-4 text-muted-foreground/60" />
          ) : item.platform === "QR_CODE" ? (
            <QrCode className="h-4 w-4 text-muted-foreground/60" />
          ) : (
            <Monitor className="h-4 w-4 text-muted-foreground/60" />
          )}
          <div className="flex-1">
            <p className="text-sm font-medium">
              {item.platform === "MOBILE"
                ? "Mobile"
                : item.platform === "QR_CODE"
                  ? "QR Code"
                  : "Web"}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm font-bold tabular-nums">{item.count}</p>
            <p className="text-[10px] text-muted-foreground/60">
              {item.percentage}%
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

function TagsSection({ data }: { data: TagItem[] }) {
  if (!data.length) {
    return (
      <p className="text-sm text-muted-foreground/60">No tags in this period</p>
    );
  }

  const max = Math.max(...data.map((d) => d.count), 1);

  return (
    <div className="space-y-2">
      {data.slice(0, 10).map((item) => (
        <div key={item.tag} className="flex items-center gap-3">
          <span className="text-xs font-medium text-foreground w-28 shrink-0 truncate">
            {item.tag}
          </span>
          <div className="flex-1 h-5 rounded bg-muted/30 overflow-hidden">
            <div
              className="h-full rounded bg-teal-500/70 transition-all"
              style={{ width: `${(item.count / max) * 100}%` }}
            />
          </div>
          <span className="text-xs font-bold tabular-nums w-8 text-right">
            {item.count}
          </span>
        </div>
      ))}
    </div>
  );
}

export function AnalyticsTab() {
  const [dateRange, setDateRange] = useState<DateRange>({
    option: "last7days",
  });
  const [analyticsType, setAnalyticsType] =
    useState<AnalyticsPinType>("single-instance");
  const user = useAuthStore((state) => state.user);
  const accessibleDepartmentIds = user?.departments?.map((d) => d.id);
  const [departmentIds, setDepartmentIds] = useState<string[] | undefined>(
    () =>
      accessibleDepartmentIds?.length ? accessibleDepartmentIds : undefined,
  );
  const [isDateRangePopoverOpen, setIsDateRangePopoverOpen] = useState(false);

  const { data: departments = [] } = useDepartments();
  const dateRangeParam = formatDateRangeForAPI(dateRange);

  const deptFilterParam = departmentIds?.length ? departmentIds : undefined;

  const { data: analytics, isLoading } = useAnalytics({
    dateRange: dateRangeParam,
    departmentIds: deptFilterParam,
    type: analyticsType,
  });

  const { data: timeseries } = useAnalyticsTimeseries({
    dateRange: dateRangeParam,
    departmentIds: deptFilterParam,
    type: analyticsType,
  });

  const isRecurring =
    analyticsType === "recurring" &&
    analytics &&
    "frequencyBreakdown" in analytics;

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-border/60 bg-surface/50 backdrop-blur-sm px-4 py-3">
        <AnalyticsFilterControls
          dateRange={dateRange}
          setDateRange={setDateRange}
          departmentIds={departmentIds}
          setDepartmentIds={setDepartmentIds}
          departments={departments}
          isDateRangePopoverOpen={isDateRangePopoverOpen}
          setIsDateRangePopoverOpen={setIsDateRangePopoverOpen}
          accessibleDepartmentIds={accessibleDepartmentIds}
          analyticsType={analyticsType}
          setAnalyticsType={setAnalyticsType}
        />
      </div>

      {Array.isArray(departmentIds) && departmentIds.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-96 text-muted-foreground gap-2">
          <Users className="h-10 w-10 text-muted-foreground/40" />
          <p className="text-sm">Select team(s) to view analytics</p>
        </div>
      ) : isLoading || !analytics || !analytics.overview ? (
        <div className="flex items-center justify-center h-96">
          <Spinner className="h-8 w-8" />
        </div>
      ) : (
        <div className="space-y-6">
          <AnalyticsOverviewSection
            analytics={analytics}
            isRecurring={!!isRecurring}
            timeseriesData={timeseries?.daily ?? []}
          />

          {isRecurring &&
          "frequencyBreakdown" in analytics &&
          analytics.frequencyBreakdown.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <TopPerformersSection performers={analytics.topPerformers} />
              <div className="rounded-xl border border-border/60 bg-surface p-5">
                <SectionHeader
                  icon={BarChart3}
                  label="Frequency Overview"
                  iconColor="bg-blue-500/10 text-blue-600 dark:text-blue-400"
                />
                <FrequencyChart data={analytics.frequencyBreakdown} />
              </div>
            </div>
          ) : !isRecurring &&
            "locationHotspots" in analytics &&
            analytics.locationHotspots.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <TopPerformersSection performers={analytics.topPerformers} />
              <div className="rounded-xl border border-border/60 bg-surface p-5">
                <SectionHeader
                  icon={MapPin}
                  label="Location Hotspots"
                  iconColor="bg-rose-500/10 text-rose-600 dark:text-rose-400"
                />
                <LocationHotspotsChart data={analytics.locationHotspots} />
              </div>
            </div>
          ) : (
            <TopPerformersSection performers={analytics.topPerformers} />
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-xl border border-border/60 bg-surface p-5">
              <SectionHeader
                icon={Clock}
                label="Pins by Hour"
                iconColor="bg-purple-500/10 text-purple-600 dark:text-purple-400"
              />
              <HourlyDistributionChart
                data={analytics.hourlyDistribution}
                color="hsl(262, 83%, 58%)"
                label="Pins"
              />
            </div>

            <div className="rounded-xl border border-border/60 bg-surface p-5">
              <SectionHeader
                icon={Clock}
                label="Pins by Day"
                iconColor="bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
              />
              <DayOfWeekSection data={analytics.dayOfWeekDistribution} />
            </div>
          </div>

          {!isRecurring && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-xl border border-border/60 bg-surface p-5">
                <SectionHeader
                  icon={Monitor}
                  label="Creation Platform"
                  iconColor="bg-sky-500/10 text-sky-600 dark:text-sky-400"
                />
                <PlatformSection data={analytics.platformBreakdown} />
              </div>

              <div className="rounded-xl border border-border/60 bg-surface p-5">
                <SectionHeader
                  icon={Tag}
                  label="Top Tags"
                  iconColor="bg-teal-500/10 text-teal-600 dark:text-teal-400"
                />
                <TagsSection data={analytics.topTags} />
              </div>
            </div>
          )}

          {analytics.departments.length > 0 && (
            <div className="rounded-xl border border-border/60 bg-surface overflow-hidden">
              <DepartmentChart
                departments={analytics.departments}
                isLoading={false}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
