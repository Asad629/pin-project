"use client";

import { useRecurringInstances } from "@/components/pins/hooks/use-recurring-instances";
import { AlertBox } from "@/components/shared/alert-box";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { isPinOverdue } from "@/lib/due-date-utils";
import {
  formatRecurrenceSummary,
  getFrequencyFlags,
} from "@/lib/recurring-utils";
import { useAuthStore } from "@/lib/stores/auth-store";
import { cn, formatDate, getFullName } from "@/lib/utils";
import type { Pin } from "@pin/contracts/entities";
import type { SeriesInstanceFilter } from "@pin/contracts/series";
import dayjs from "dayjs";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Circle,
  Clock,
  Info,
  XCircle,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef } from "react";
import { SeriesEndBanner } from "./series-end-banner";

interface AllInstancesViewProps {
  pin?: Pin;
  recurrenceId?: string;
  onClose?: () => void;
  showHeader?: boolean;
}

export function AllInstancesView({
  pin,
  recurrenceId: recurrenceIdProp,
  onClose,
  showHeader = true,
}: AllInstancesViewProps) {
  const router = useRouter();
  const tenant = useAuthStore((state) => state.tenant);
  const tenantTimezone = tenant?.timezone || "America/New_York";
  const recurrence_ = pin?.recurrenceTemplate || pin?.recurrence;
  const recurrenceId = recurrenceIdProp || recurrence_?.id || "";

  const {
    isLoading,
    isFetchingNextPage,
    data,
    selectedFilter,
    setSelectedFilter,
    occurrences,
    projections,
    hasMore,
    loadMore,
  } = useRecurringInstances(recurrenceId, true);

  // Use recurrence from API response, fallback to pin's recurrence
  const recurrence =
    data?.recurrence || pin?.recurrenceTemplate || pin?.recurrence;
  const frequencyFlags = getFrequencyFlags(recurrence?.frequency);
  const scheduleSummary = formatRecurrenceSummary(
    recurrence,
    true,
    true,
    tenantTimezone,
    pin?.dueDateTime,
  );

  const handleInstanceClick = (instanceId: string) => {
    onClose?.();
    router.push(`/pins/${instanceId}`);
  };

  const counts = data?.counts || {
    active: 0,
    overdue: 0,
    completed: 0,
    cancelled: 0,
  };

  const showCreationInfo =
    frequencyFlags.usesDaysToComplete &&
    recurrence?.daysToComplete !== undefined &&
    recurrence.daysToComplete > 0;

  const getCreationInfoText = () => {
    if (!recurrence) return "";
    const daysToComplete = recurrence.daysToComplete ?? 0;

    if (daysToComplete === 0) {
      return "Pin is due the same day it is created";
    }
    return `${daysToComplete} day${
      daysToComplete === 1 ? "" : "s"
    } to complete after creation`;
  };

  return (
    <div className="flex flex-col h-full">
      {showHeader && pin && (
        <div className="space-y-4 shrink-0">
          {/* Schedule Overview Card */}
          <div className="rounded-lg border bg-card p-4 space-y-2">
            <h3 className="font-semibold text-base">{pin.title}</h3>
            <p className="text-sm text-muted-foreground">{scheduleSummary}</p>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span>Started {formatDate(recurrence?.startDateTime || "")}</span>
            </div>
          </div>

          {/* Series Ended Banner */}
          <SeriesEndBanner
            endDateTime={recurrence?.endDateTime}
            timezone={tenantTimezone}
          />

          {/* Creation Info Box */}
          {showCreationInfo && (
            <AlertBox
              variant="info"
              icon={<Info className="h-4 w-4 text-blue-600" />}
            >
              <p className="font-medium">{getCreationInfoText()}</p>
            </AlertBox>
          )}
        </div>
      )}

      {/* Filter Tabs — fixed */}
      <div className="shrink-0">
        <Tabs
          value={selectedFilter}
          onValueChange={(v) => setSelectedFilter(v as SeriesInstanceFilter)}
        >
          <TabsList className="w-full grid grid-cols-5 h-10">
            <TabsTrigger value="active" className="text-xs h-8">
              Active{counts.active > 0 ? ` (${counts.active})` : ""}
            </TabsTrigger>
            <TabsTrigger value="overdue" className="text-xs h-8">
              Overdue{counts.overdue > 0 ? ` (${counts.overdue})` : ""}
            </TabsTrigger>
            <TabsTrigger value="scheduled" className="text-xs h-8">
              Scheduled
            </TabsTrigger>
            <TabsTrigger value="completed" className="text-xs h-8">
              Completed{counts.completed > 0 ? ` (${counts.completed})` : ""}
            </TabsTrigger>
            <TabsTrigger value="cancelled" className="text-xs h-8">
              Cancelled{counts.cancelled > 0 ? ` (${counts.cancelled})` : ""}
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Scrollable list */}
      <div className="flex-1 min-h-0 overflow-y-auto mt-4 space-y-3">
        <InfoBox filter={selectedFilter} />

        {isLoading ? (
          <div className="py-12 flex items-center justify-center">
            <Spinner className="h-6 w-6" />
          </div>
        ) : selectedFilter === "scheduled" && projections.length === 0 ? (
          <EmptyState filter={selectedFilter} />
        ) : selectedFilter !== "scheduled" && occurrences.length === 0 ? (
          <EmptyState filter={selectedFilter} />
        ) : (
          <div className="space-y-2">
            {selectedFilter === "scheduled" &&
              projections.map((proj, idx) => (
                <ProjectedInstanceCard
                  key={`proj-${idx}`}
                  projection={proj}
                  hideTime={false}
                />
              ))}
            {selectedFilter !== "scheduled" &&
              occurrences.map((occ) => (
                <InstanceCard
                  key={occ.id}
                  occurrence={occ}
                  onPress={() => handleInstanceClick(occ.id)}
                  isCurrentPin={!!pin && occ.id === pin.id}
                  hideTime={false}
                  isHourly={frequencyFlags.isHourly}
                  timezone={tenantTimezone}
                />
              ))}
          </div>
        )}

        {hasMore && (
          <LoadMoreSentinel
            onLoadMore={loadMore}
            isLoading={isFetchingNextPage}
          />
        )}
      </div>
    </div>
  );
}

interface InstanceCardProps {
  occurrence: Pin;
  onPress: () => void;
  isCurrentPin: boolean;
  hideTime: boolean;
  isHourly: boolean;
  timezone?: string;
}

function InstanceCard({
  occurrence,
  onPress,
  isCurrentPin,
  hideTime,
  isHourly,
  timezone,
}: InstanceCardProps) {
  const isCompleted = occurrence.status === "COMPLETE";
  const isCancelled = occurrence.status === "CANCELLED";

  const isOverdue = isPinOverdue(
    occurrence.dueDateTime,
    isCompleted || isCancelled,
    timezone,
  );

  // Icon and color based on status
  let IconComponent: typeof CheckCircle2;
  let iconColor: string;
  let bgColor: string;

  if (isCompleted) {
    IconComponent = CheckCircle2;
    iconColor = "text-green-700 dark:text-green-300";
    bgColor = "bg-green-500/15";
  } else if (isCancelled) {
    IconComponent = XCircle;
    iconColor = "text-orange-700 dark:text-orange-300";
    bgColor = "bg-orange-500/15";
  } else if (isOverdue) {
    IconComponent = AlertCircle;
    iconColor = "text-red-700 dark:text-red-300";
    bgColor = "bg-red-500/15";
  } else {
    IconComponent = Clock;
    iconColor = "text-blue-700 dark:text-blue-300";
    bgColor = "bg-blue-500/15";
  }

  // Date formatting
  const dateFormat =
    isHourly && !hideTime
      ? "MMM D, YYYY [at] h:mm A"
      : "MMM D, YYYY [at] h:mm A";
  const hasDueDate = !!occurrence.dueDateTime;
  const dateStr = hasDueDate
    ? `Due: ${dayjs(occurrence.dueDateTime).format(dateFormat)}`
    : dayjs(occurrence.createdAt).format(dateFormat);

  // Assignment text based on status
  let assignmentText: string;
  if (isCancelled) {
    // Extract cancellation reason from description
    const description = occurrence.description || "";
    const reasonMatch = description.match(
      /Instance Cancelled - Reason: (.+?)(?:\n|$)/,
    );
    if (reasonMatch) {
      assignmentText = `Reason: ${reasonMatch[1]}`;
    } else if (description.includes("Instance Cancelled")) {
      assignmentText = "Reason: No reason provided";
    } else {
      assignmentText = `Reason: ${description || "No reason provided"}`;
    }
  } else if (isCompleted && occurrence.completion) {
    assignmentText = `Completed by ${getFullName(
      occurrence.completion.completedBy,
    )} at ${dayjs(occurrence.completion.completedAt).format("MMM D, h:mm A")}`;
  } else {
    // Show assignee or department
    const assigneeName =
      (occurrence.assignee ? getFullName(occurrence.assignee) : null) ||
      occurrence.department?.name ||
      "Unassigned";
    assignmentText = `Assigned to ${assigneeName}`;
  }

  const isTappable = !isCurrentPin;

  return (
    <button
      onClick={isTappable ? onPress : undefined}
      disabled={!isTappable}
      className={cn(
        "w-full flex items-center gap-3 p-4 rounded-xl bg-surface hover:bg-muted/50 transition-colors text-left",
        !isTappable && "cursor-default hover:bg-surface",
      )}
    >
      <div
        className={cn(
          "h-10 w-10 rounded-full flex items-center justify-center shrink-0",
          bgColor,
        )}
      >
        <IconComponent className={cn("h-5 w-5", iconColor)} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2 mb-1">
          <p className="text-sm font-semibold text-foreground">{dateStr}</p>
          {isCurrentPin && (
            <Badge
              variant="secondary"
              className="text-[11px] font-bold tracking-wide"
            >
              VIEWING
            </Badge>
          )}
        </div>
        <p className="text-xs text-muted-foreground truncate">
          {assignmentText}
        </p>
      </div>
      {isTappable && (
        <ChevronRight className="h-5 w-5 text-muted-foreground/70 shrink-0" />
      )}
    </button>
  );
}

interface ProjectedInstanceCardProps {
  projection: { date: string; dueDate: string };
  hideTime: boolean;
}

function ProjectedInstanceCard({
  projection,
  hideTime,
}: ProjectedInstanceCardProps) {
  // For hourly pins, show time in the title (creation time)
  const dateStr = dayjs(projection.date).format("MMM D, YYYY [at] h:mm A");

  const dueDateStr = hideTime
    ? dayjs(projection.dueDate).format("MMM D, YYYY")
    : dayjs(projection.dueDate).format("MMM D, YYYY [at] h:mm A");

  const showDueDate = !dayjs(projection.date).isSame(
    dayjs(projection.dueDate),
    "minute",
  );

  return (
    <div className="flex items-center gap-3 p-4 rounded-xl bg-surface border border-dashed border-border">
      <div className="h-10 w-10 rounded-full flex items-center justify-center shrink-0 bg-gray-400">
        <Circle className="h-5 w-5 text-white" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-foreground opacity-70">
          {dateStr}
        </p>
        {showDueDate && (
          <p className="text-xs text-muted-foreground opacity-70">
            Due {dueDateStr}
          </p>
        )}
      </div>
    </div>
  );
}

interface InfoBoxProps {
  filter: SeriesInstanceFilter;
}

function InfoBox({ filter }: InfoBoxProps) {
  if (filter === "active") {
    return (
      <AlertBox
        variant="info"
        title="Active Pins"
        titleClassName="text-sm"
        icon={<Clock className="h-4 w-4 text-blue-600" />}
      >
        These pins have been created and are ready to be worked on.
      </AlertBox>
    );
  }

  if (filter === "scheduled") {
    return (
      <AlertBox
        variant="info"
        title="Schedule Preview"
        titleClassName="text-sm"
        icon={<Calendar className="h-4 w-4 text-blue-600" />}
      >
        These dates show when pins will be created. Once created, they&apos;ll
        appear in your pin list.
      </AlertBox>
    );
  }

  return null;
}

interface EmptyStateProps {
  filter: SeriesInstanceFilter;
}

function EmptyState({ filter }: EmptyStateProps) {
  return (
    <div className="py-12 text-center text-muted-foreground">
      <p className="text-sm">No {filter} pins</p>
    </div>
  );
}

function LoadMoreSentinel({
  onLoadMore,
  isLoading,
}: {
  onLoadMore: () => void;
  isLoading: boolean;
}) {
  const sentinelRef = useRef<HTMLDivElement>(null);

  const handleIntersect = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      if (entries[0]?.isIntersecting && !isLoading) {
        onLoadMore();
      }
    },
    [onLoadMore, isLoading],
  );

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(handleIntersect, {
      threshold: 0,
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [handleIntersect]);

  return (
    <div ref={sentinelRef} className="flex items-center justify-center py-4">
      <Spinner className="h-5 w-5" />
    </div>
  );
}
