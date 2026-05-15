"use client";

import dayjs from "dayjs";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  Layers,
  MinusCircle,
  PauseCircle,
  Repeat,
  XCircle,
} from "lucide-react";

interface InstanceCounts {
  active: number;
  overdue: number;
  completed: number;
  cancelled: number;
}

interface InstanceDueInfo {
  dueDateTime: string;
  isOverdue: boolean;
}

interface SeriesScheduleSummaryProps {
  title?: string;
  description?: string | null;
  scheduleSummary: string | null;
  nextOccurrence?: string | null;
  endDateTime?: string | null | undefined;
  isEnded: boolean;
  isPaused: boolean;
  isInactive: boolean;
  occurrenceCount?: number;
  instanceCounts?: InstanceCounts;
  instanceDue?: InstanceDueInfo;
}

export function SeriesScheduleSummary({
  title,
  description,
  scheduleSummary,
  nextOccurrence,
  endDateTime,
  isEnded,
  isPaused,
  isInactive,
  occurrenceCount,
  instanceCounts,
  instanceDue,
}: SeriesScheduleSummaryProps) {
  const count = occurrenceCount ?? 0;
  const showBreakdown = instanceCounts && count > 0;

  return (
    <div className="rounded-xl border bg-surface p-4 space-y-2">
      {title && (
        <h3 className="text-base font-semibold text-foreground line-clamp-2">
          {title}
        </h3>
      )}
      {description && (
        <p className="text-sm text-muted-foreground leading-5">{description}</p>
      )}

      {(title || description) && <div className="border-t my-4" />}

      <div className="space-y-2.5">
        <div className="flex items-center gap-2.5">
          <Repeat className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
          <span className="text-[13px] font-medium text-muted-foreground">
            {scheduleSummary}
          </span>
        </div>

        {isPaused ? (
          <div className="flex items-center gap-2.5">
            <PauseCircle className="h-3.5 w-3.5 text-orange-500 dark:text-orange-400 shrink-0" />
            <span className="text-[13px] font-medium text-orange-500 dark:text-orange-400">
              Series is paused
            </span>
          </div>
        ) : !isEnded && !isInactive && nextOccurrence ? (
          <div className="flex items-center gap-2.5">
            <Calendar className="h-3.5 w-3.5 text-muted-foreground/70 shrink-0" />
            <span className="text-[13px] font-medium text-muted-foreground">
              Next: {dayjs(nextOccurrence).format("MMM D, YYYY [at] h:mm A")}
            </span>
          </div>
        ) : null}

        <div className="flex items-center gap-2.5">
          {isEnded ? (
            <>
              <AlertCircle className="h-3.5 w-3.5 text-red-500 dark:text-red-400 shrink-0" />
              <span className="text-[13px] font-semibold text-red-500 dark:text-red-400">
                Ended{" "}
                {endDateTime ? dayjs(endDateTime).format("MMM D, YYYY") : ""}
              </span>
            </>
          ) : endDateTime ? (
            <>
              <Calendar className="h-3.5 w-3.5 text-muted-foreground/70 shrink-0" />
              <span className="text-[13px] font-medium text-muted-foreground">
                Ends {dayjs(endDateTime).format("MMM D, YYYY")}
              </span>
            </>
          ) : (
            <>
              <MinusCircle className="h-3.5 w-3.5 text-muted-foreground/70 shrink-0" />
              <span className="text-[13px] font-medium text-muted-foreground">
                Never ends
              </span>
            </>
          )}
        </div>

        {instanceDue && (
          <div className="flex items-center gap-2.5">
            <Clock
              className={`h-3.5 w-3.5 shrink-0 ${
                instanceDue.isOverdue
                  ? "text-red-500"
                  : "text-muted-foreground/70"
              }`}
            />
            <span
              className={`text-[13px] font-medium ${
                instanceDue.isOverdue ? "text-red-500" : "text-muted-foreground"
              }`}
            >
              Due:{" "}
              {dayjs(instanceDue.dueDateTime).format("MMM D, YYYY [at] h:mm A")}
              {instanceDue.isOverdue && " (Overdue)"}
            </span>
          </div>
        )}

        <div className="flex items-center gap-2.5">
          <Layers className="h-3.5 w-3.5 text-muted-foreground/70 shrink-0" />
          <span className="text-[13px] font-medium text-muted-foreground">
            {count} instance{count !== 1 ? "s" : ""}
          </span>
        </div>

        {showBreakdown && (
          <div className="ml-6 space-y-1.5">
            {instanceCounts.active > 0 && (
              <div className="flex items-center gap-2.5">
                <Circle className="h-3 w-3 text-blue-600 dark:text-blue-400 shrink-0" />
                <span className="text-xs font-medium text-muted-foreground">
                  {instanceCounts.active} active
                </span>
              </div>
            )}
            {instanceCounts.overdue > 0 && (
              <div className="flex items-center gap-2.5">
                <AlertCircle className="h-3 w-3 text-red-500 dark:text-red-400 shrink-0" />
                <span className="text-xs font-medium text-muted-foreground">
                  {instanceCounts.overdue} overdue
                </span>
              </div>
            )}
            {instanceCounts.completed > 0 && (
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-3 w-3 text-green-600 dark:text-green-400 shrink-0" />
                <span className="text-xs font-medium text-muted-foreground">
                  {instanceCounts.completed} completed
                </span>
              </div>
            )}
            {instanceCounts.cancelled > 0 && (
              <div className="flex items-center gap-2.5">
                <XCircle className="h-3 w-3 text-orange-500 dark:text-orange-400 shrink-0" />
                <span className="text-xs font-medium text-muted-foreground">
                  {instanceCounts.cancelled} cancelled
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
