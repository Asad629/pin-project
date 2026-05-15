"use client";

import { AnalyticsIncidentsSection } from "@/components/analytics/analytics-incidents-section";
import { useIncidentAnalytics } from "@/components/analytics/hooks/use-incident-analytics";
import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { DateRangeFilter } from "@/components/shared/filters";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { formatDateRangeForAPI, type DateRange } from "@/lib/analytics-utils";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Calendar as CalendarIcon, ChevronDown } from "lucide-react";
import { useState } from "react";

const DATE_PRESETS = [
  { value: "today", label: "Today" },
  { value: "last7days", label: "Last 7 days" },
  { value: "last30days", label: "Last 30 days" },
] as const;

function getDateLabel(dateRange: DateRange): string {
  if (dateRange.option === "today") return "Today";
  if (dateRange.option === "last7days") return "Last 7 days";
  if (dateRange.option === "last30days") return "Last 30 days";
  if (
    dateRange.option === "custom" &&
    dateRange.startDate &&
    dateRange.endDate
  ) {
    return `${format(dateRange.startDate, "MMM d")} – ${format(dateRange.endDate, "MMM d")}`;
  }
  return "Custom Range";
}

export default function IncidentAnalyticsPage() {
  const [dateRange, setDateRange] = useState<DateRange>({
    option: "last30days",
  });
  const [isDateRangePopoverOpen, setIsDateRangePopoverOpen] = useState(false);

  const dateRangeParam = formatDateRangeForAPI(dateRange);

  const { data, isLoading } = useIncidentAnalytics({
    dateRange: dateRangeParam,
  });

  return (
    <PageShell>
      <PageHeader>
        <h1 className="text-lg font-semibold tracking-tight text-heading">
          Incident Analytics
        </h1>
      </PageHeader>
      <div className="flex-1 overflow-auto">
        <div className="p-4 space-y-5">
          <div className="rounded-xl border border-border/60 bg-surface/50 backdrop-blur-sm px-4 py-3">
            <div className="flex items-center gap-3 flex-wrap">
              <Popover
                open={isDateRangePopoverOpen}
                onOpenChange={setIsDateRangePopoverOpen}
              >
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    className="inline-flex items-center gap-2 rounded-lg border border-border/60 bg-surface px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-border hover:bg-muted/30"
                  >
                    <CalendarIcon className="h-3.5 w-3.5 text-muted-foreground" />
                    {getDateLabel(dateRange)}
                    <ChevronDown className="h-3 w-3 text-muted-foreground/60" />
                  </button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <div className="p-3 space-y-3">
                    <div className="space-y-1">
                      {DATE_PRESETS.map((preset) => (
                        <button
                          key={preset.value}
                          type="button"
                          onClick={() => setDateRange({ option: preset.value })}
                          className={cn(
                            "flex w-full items-center rounded-md px-3 py-1.5 text-sm transition-colors",
                            dateRange.option === preset.value
                              ? "bg-primary/10 font-medium text-primary"
                              : "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
                          )}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                    <Separator />
                    <div className="space-y-1.5">
                      <p className="text-[11px] font-semibold text-muted-foreground/80 uppercase tracking-widest px-1">
                        Custom Range
                      </p>
                      <DateRangeFilter
                        from={dateRange.startDate?.toISOString()}
                        to={dateRange.endDate?.toISOString()}
                        onChange={(from, to) => {
                          const startDate = from ? new Date(from) : undefined;
                          const endDate = to
                            ? new Date(new Date(to).setHours(23, 59, 59, 999))
                            : undefined;
                          setDateRange({
                            option: "custom",
                            startDate,
                            endDate,
                          });
                        }}
                      />
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </div>

          {isLoading || !data ? (
            <div className="flex items-center justify-center h-96">
              <Spinner className="h-8 w-8" />
            </div>
          ) : (
            <AnalyticsIncidentsSection data={data} />
          )}
        </div>
      </div>
    </PageShell>
  );
}
