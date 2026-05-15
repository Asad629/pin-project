"use client";

import { UserAvatar } from "@/components/shared/avatars/user-avatar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  formatDurationFromMinutes,
  formatTrendChange,
  getTrendColor,
} from "@/lib/analytics-utils";
import { cn, getFullName } from "@/lib/utils";
import {
  ArrowRightLeft,
  Clock,
  FileText,
  MapPin,
  Minus,
  Monitor,
  Shield,
  Smartphone,
  TrendingDown,
  TrendingUp,
  Trophy,
} from "lucide-react";
import Link from "next/link";
import { CompletionRadialChart } from "./charts/completion-radial-chart";
import { IncidentHourlyChart } from "./charts/incident-hourly-chart";
import { IncidentTimeseriesChart } from "./charts/incident-timeseries-chart";
import { IncidentTypeChart } from "./charts/incident-type-chart";
import { LocationHotspotsChart } from "./charts/location-hotspots-chart";
import type {
  IncidentAnalyticsData,
  TopResponder,
} from "./hooks/use-incident-analytics";

interface AnalyticsIncidentsSectionProps {
  data: IncidentAnalyticsData;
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

function SectionHeader({
  icon: Icon,
  label,
  iconColor,
}: {
  icon: typeof Shield;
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

export function AnalyticsIncidentsSection({
  data,
}: AnalyticsIncidentsSectionProps) {
  const { overview } = data;

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-border/60 bg-surface overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-[auto_1fr] gap-0">
          <div className="flex items-center justify-center px-8 py-6 border-b lg:border-b-0 lg:border-r border-border/40 bg-gradient-to-b lg:bg-gradient-to-r from-muted/30 to-transparent">
            <CompletionRadialChart
              value={overview.clearanceRate}
              label="Clearance Rate"
              size="lg"
            />
          </div>

          <div className="p-5 flex">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 flex-1">
              <MetricPill
                label="Total Incidents"
                description="Total number of incidents created in the selected time period"
                value={overview.totalIncidents.toString()}
                trend={overview.trends?.totalIncidents}
                trendMetric="totalIncidents"
              />
              <MetricPill
                label="Open"
                description="Incidents still in OPEN status that haven't been dispatched yet"
                value={overview.openIncidents.toString()}
                valueClass={
                  overview.openIncidents > 0
                    ? "text-amber-600 dark:text-amber-400"
                    : "text-emerald-600 dark:text-emerald-400"
                }
                trend={overview.trends?.openIncidents}
                trendMetric="openIncidents"
              />
              <MetricPill
                label="Avg Response"
                description="Average time from incident creation to first dispatch"
                value={formatDurationFromMinutes(
                  overview.avgResponseTimeMinutes,
                )}
                trend={overview.trends?.avgResponseTimeMinutes}
                trendMetric="avgResponseTimeMinutes"
              />
              <MetricPill
                label="Avg Resolution"
                description="Average time from incident creation to clearance"
                value={formatDurationFromMinutes(
                  overview.avgResolutionTimeMinutes,
                )}
                trend={overview.trends?.avgResolutionTimeMinutes}
                trendMetric="avgResolutionTimeMinutes"
              />
              <MetricPill
                label="Avg On-Scene"
                description="Average time responders spend on scene before clearing the incident"
                value={formatDurationFromMinutes(
                  overview.avgOnSceneTimeMinutes,
                )}
                trend={overview.trends?.avgOnSceneTimeMinutes}
                trendMetric="avgOnSceneTimeMinutes"
              />
              <MetricPill
                label="Reports Filed"
                description="Percentage of incidents that have at least one formal incident report attached"
                value={`${data.reportCompleteness.percentage}%`}
                valueClass={
                  data.reportCompleteness.percentage >= 80
                    ? "text-emerald-600 dark:text-emerald-400"
                    : data.reportCompleteness.percentage >= 50
                      ? "text-amber-600 dark:text-amber-400"
                      : "text-red-600 dark:text-red-400"
                }
              />
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-border/60 bg-surface p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-[11px] font-semibold text-muted-foreground/80 uppercase tracking-widest">
            Created vs Cleared
          </h3>
        </div>
        <IncidentTimeseriesChart data={data.timeseries} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-border/60 bg-surface p-5">
          <SectionHeader
            icon={Shield}
            label="Incident Types"
            iconColor="bg-blue-500/10 text-blue-600 dark:text-blue-400"
          />
          <IncidentTypeChart data={data.typeBreakdown} />
        </div>

        {data.subcategoryBreakdown.length > 0 ? (
          <div className="rounded-xl border border-border/60 bg-surface p-5">
            <SectionHeader
              icon={Shield}
              label="Top Subcategories"
              iconColor="bg-amber-500/10 text-amber-600 dark:text-amber-400"
            />
            <SubcategorySection data={data.subcategoryBreakdown} />
          </div>
        ) : data.locationHotspots.length > 0 ? (
          <div className="rounded-xl border border-border/60 bg-surface p-5">
            <SectionHeader
              icon={MapPin}
              label="Location Hotspots"
              iconColor="bg-rose-500/10 text-rose-600 dark:text-rose-400"
            />
            <LocationHotspotsChart
              data={data.locationHotspots.map((h) => ({
                location: h.location,
                locationId: h.locationId,
                pinCount: h.count,
                percentageOfTotal: h.percentage,
              }))}
            />
          </div>
        ) : null}
      </div>

      {data.subcategoryBreakdown.length > 0 &&
        data.locationHotspots.length > 0 && (
          <div className="rounded-xl border border-border/60 bg-surface p-5">
            <SectionHeader
              icon={MapPin}
              label="Location Hotspots"
              iconColor="bg-rose-500/10 text-rose-600 dark:text-rose-400"
            />
            <LocationHotspotsChart
              data={data.locationHotspots.map((h) => ({
                location: h.location,
                locationId: h.locationId,
                pinCount: h.count,
                percentageOfTotal: h.percentage,
              }))}
            />
          </div>
        )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-border/60 bg-surface p-5">
          <SectionHeader
            icon={Clock}
            label="Incidents by Hour"
            iconColor="bg-purple-500/10 text-purple-600 dark:text-purple-400"
          />
          <IncidentHourlyChart data={data.hourlyDistribution} />
        </div>

        <div className="rounded-xl border border-border/60 bg-surface p-5">
          <SectionHeader
            icon={Clock}
            label="Incidents by Day"
            iconColor="bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
          />
          <DayOfWeekSection data={data.dayOfWeekDistribution} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="rounded-xl border border-border/60 bg-surface p-5">
          <SectionHeader
            icon={Monitor}
            label="Creation Platform"
            iconColor="bg-sky-500/10 text-sky-600 dark:text-sky-400"
          />
          <PlatformSection data={data.platformBreakdown} />
        </div>

        <div className="rounded-xl border border-border/60 bg-surface p-5 overflow-hidden">
          <SectionHeader
            icon={ArrowRightLeft}
            label="Pin Conversions"
            iconColor="bg-orange-500/10 text-orange-600 dark:text-orange-400"
          />
          <PinConversionSection data={data.pinConversion} />
        </div>

        <div className="rounded-xl border border-border/60 bg-surface p-5 overflow-hidden">
          <SectionHeader
            icon={FileText}
            label="Report Coverage"
            iconColor="bg-teal-500/10 text-teal-600 dark:text-teal-400"
          />
          <ReportSection data={data.reportCompleteness} />
        </div>
      </div>

      {data.topResponders.length > 0 && (
        <TopRespondersSection responders={data.topResponders} />
      )}
    </div>
  );
}

function DayOfWeekSection({
  data,
}: {
  data: IncidentAnalyticsData["dayOfWeekDistribution"];
}) {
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

function PlatformSection({
  data,
}: {
  data: IncidentAnalyticsData["platformBreakdown"];
}) {
  if (!data.length) {
    return <p className="text-sm text-muted-foreground/60">No data</p>;
  }

  return (
    <div className="space-y-3">
      {data.map((item) => (
        <div key={item.platform} className="flex items-center gap-3">
          {item.platform === "MOBILE" ? (
            <Smartphone className="h-4 w-4 text-muted-foreground/60" />
          ) : (
            <Monitor className="h-4 w-4 text-muted-foreground/60" />
          )}
          <div className="flex-1">
            <p className="text-sm font-medium">
              {item.platform === "MOBILE" ? "Mobile" : "Web"}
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

function PinConversionSection({
  data,
}: {
  data: IncidentAnalyticsData["pinConversion"];
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2">
      <p className="text-3xl font-bold tabular-nums text-foreground">
        {data.converted}
      </p>
      <p className="text-xs text-muted-foreground/60">
        of {data.total} incidents from pins ({data.percentage}%)
      </p>
      <div className="w-full h-2 rounded-full bg-muted/40 mt-2">
        <div
          className="h-full rounded-full bg-orange-500/70 transition-all"
          style={{ width: `${data.percentage}%` }}
        />
      </div>
    </div>
  );
}

function ReportSection({
  data,
}: {
  data: IncidentAnalyticsData["reportCompleteness"];
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2">
      <p className="text-3xl font-bold tabular-nums text-foreground">
        {data.withReports}
      </p>
      <p className="text-xs text-muted-foreground/60">
        of {data.withReports + data.withoutReports} have reports (
        {data.percentage}%)
      </p>
      <div className="w-full h-2 rounded-full bg-muted/40 mt-2">
        <div
          className={cn(
            "h-full rounded-full transition-all",
            data.percentage >= 80
              ? "bg-emerald-500/70"
              : data.percentage >= 50
                ? "bg-amber-500/70"
                : "bg-red-500/70",
          )}
          style={{ width: `${data.percentage}%` }}
        />
      </div>
    </div>
  );
}

function SubcategorySection({
  data,
}: {
  data: IncidentAnalyticsData["subcategoryBreakdown"];
}) {
  const TYPE_COLORS: Record<string, string> = {
    SECURITY: "bg-blue-500/70",
    SAFETY: "bg-amber-500/70",
    MEDICAL: "bg-red-500/70",
  };

  const max = Math.max(...data.map((d) => d.count), 1);

  return (
    <div className="space-y-2">
      {data.slice(0, 10).map((item) => (
        <div
          key={`${item.type}-${item.subcategory}`}
          className="flex items-center gap-3"
        >
          <span className="text-xs font-medium text-foreground w-32 shrink-0 truncate">
            {item.subcategory}
          </span>
          <div className="flex-1 h-5 rounded bg-muted/30 overflow-hidden">
            <div
              className={cn(
                "h-full rounded transition-all",
                TYPE_COLORS[item.type] || "bg-muted",
              )}
              style={{ width: `${(item.count / max) * 100}%` }}
            />
          </div>
          <span className="text-[10px] text-muted-foreground/60 w-16 shrink-0">
            {item.type}
          </span>
          <span className="text-xs font-bold tabular-nums w-8 text-right">
            {item.count}
          </span>
        </div>
      ))}
    </div>
  );
}

function TopRespondersSection({ responders }: { responders: TopResponder[] }) {
  const RANK_STYLES = [
    "bg-gradient-to-br from-amber-400 to-amber-600 text-white shadow-amber-500/25",
    "bg-gradient-to-br from-gray-300 to-gray-500 text-white shadow-gray-400/25",
    "bg-gradient-to-br from-orange-400 to-orange-600 text-white shadow-orange-500/25",
  ];

  return (
    <div className="rounded-xl border border-border/60 bg-surface p-5">
      <div className="flex items-center gap-2 mb-5">
        <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-amber-500/10">
          <Trophy className="h-3.5 w-3.5 text-amber-500" />
        </div>
        <h3 className="text-[11px] font-semibold text-muted-foreground/80 uppercase tracking-widest">
          Top Responders
        </h3>
      </div>
      <div className="space-y-1">
        {responders.slice(0, 5).map((responder, index) => (
          <Link
            key={responder.user.id}
            href={`/users/${responder.user.id}`}
            className="block group"
          >
            <div className="flex items-center gap-3 rounded-lg px-3 py-2.5 -mx-1 transition-all hover:bg-muted/30">
              <div
                className={cn(
                  "w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 shadow-sm",
                  RANK_STYLES[index] || "bg-muted text-muted-foreground",
                )}
              >
                {index + 1}
              </div>
              <UserAvatar user={responder.user} size={32} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-foreground truncate group-hover:underline decoration-foreground/20 underline-offset-2">
                  {getFullName(responder.user)}
                </p>
                <p className="text-[10px] text-muted-foreground/60 truncate">
                  {responder.user.departments?.[0]?.name || "No Department"}
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs shrink-0">
                <div className="text-right">
                  <p className="font-bold text-foreground tabular-nums">
                    {responder.incidentCount}
                  </p>
                  <p className="text-[9px] text-muted-foreground/50">cleared</p>
                </div>
                <div className="w-px h-6 bg-border/40" />
                <div className="text-right">
                  <p className="font-bold text-foreground tabular-nums">
                    {formatDurationFromMinutes(
                      responder.avgResponseTimeMinutes,
                    )}
                  </p>
                  <p className="text-[9px] text-muted-foreground/50">avg</p>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
