import {
  DateRangeFilter,
  DepartmentFilterSection,
} from "@/components/shared/filters";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import type { DateRange } from "@/lib/analytics-utils";
import { cn } from "@/lib/utils";
import type { AnalyticsPinType } from "@pin/contracts/analytics";
import { analyticsPinTypeValues } from "@pin/contracts/analytics/values";
import type { Department } from "@pin/contracts/entities";
import { format } from "date-fns";
import { Calendar as CalendarIcon, ChevronDown } from "lucide-react";

const TYPE_LABELS: Record<AnalyticsPinType, string> = {
  "single-instance": "Single-Instance",
  recurring: "Recurring",
};

const TYPE_OPTIONS = analyticsPinTypeValues.map((value) => ({
  value,
  label: TYPE_LABELS[value],
}));

interface AnalyticsFilterControlsProps {
  dateRange: DateRange;
  setDateRange: (range: DateRange) => void;
  departmentIds: string[] | undefined;
  setDepartmentIds: (departments: string[] | undefined) => void;
  departments: Department[];
  isDateRangePopoverOpen: boolean;
  setIsDateRangePopoverOpen: (open: boolean) => void;
  accessibleDepartmentIds?: string[];
  analyticsType: AnalyticsPinType;
  setAnalyticsType: (type: AnalyticsPinType) => void;
}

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

const DATE_PRESETS = [
  { value: "today", label: "Today" },
  { value: "last7days", label: "Last 7 days" },
  { value: "last30days", label: "Last 30 days" },
] as const;

export function AnalyticsFilterControls({
  dateRange,
  setDateRange,
  departmentIds,
  setDepartmentIds,
  departments,
  isDateRangePopoverOpen,
  setIsDateRangePopoverOpen,
  accessibleDepartmentIds,
  analyticsType,
  setAnalyticsType,
}: AnalyticsFilterControlsProps) {
  return (
    <div className="flex items-center gap-3 flex-wrap">
      <div className="inline-flex rounded-lg bg-muted/60 p-0.5">
        {TYPE_OPTIONS.map((option) => {
          const isActive = analyticsType === option.value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => setAnalyticsType(option.value)}
              className={cn(
                "relative rounded-md px-3.5 py-1.5 text-xs font-medium transition-all",
                isActive
                  ? "bg-surface text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      <div className="h-5 w-px bg-border/60" />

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

      <div className="h-5 w-px bg-border/60" />

      <DepartmentFilterSection
        departments={departments}
        selectedIds={departmentIds}
        onChange={setDepartmentIds}
        accessibleDepartmentIds={accessibleDepartmentIds}
      />
    </div>
  );
}
