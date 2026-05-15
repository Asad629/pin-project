"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatRecurrenceSummary } from "@/lib/recurring-utils";
import { useAuthStore } from "@/lib/stores/auth-store";
import type { PinRecurrenceData } from "@pin/contracts/entities";
import type { RecurrenceFrequency } from "@pin/contracts/pins";
import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";
import { Calendar, Clock, Info, Lock } from "lucide-react";
import { useState } from "react";

dayjs.extend(utc);
dayjs.extend(timezone);

interface EditScheduleFormProps {
  recurrenceData: PinRecurrenceData | null | undefined;
  occurrenceCount?: number;
  isParent?: boolean;
  onSubmit: (params: {
    timeOfDay: string;
    effectiveDate: string;
    newCreationDate?: string;
    newDaysToComplete?: number;
  }) => Promise<unknown>;
  isPending?: boolean;
  onBack: () => void;
  onClose: () => void;
}

const getFrequencyFlags = (frequency?: RecurrenceFrequency) => {
  return {
    isHourly: frequency === "HOURLY",
    isDaily: frequency === "DAILY",
    usesDaysToComplete: [
      "WEEKLY",
      "BIWEEKLY",
      "MONTHLY",
      "EVERY_3_MONTHS",
      "EVERY_6_MONTHS",
      "YEARLY",
    ].includes(frequency || ""),
  };
};

const formatFrequencyLabel = (frequency: RecurrenceFrequency): string => {
  const labels: Record<RecurrenceFrequency, string> = {
    HOURLY: "Hourly",
    DAILY: "Daily",
    WEEKLY: "Weekly",
    BIWEEKLY: "Biweekly",
    MONTHLY: "Monthly",
    EVERY_3_MONTHS: "Every 3 Months",
    EVERY_6_MONTHS: "Every 6 Months",
    YEARLY: "Yearly",
  };
  return labels[frequency] || frequency;
};

export function EditScheduleForm({
  recurrenceData,
  occurrenceCount,
  isParent = true,
  onSubmit,
  isPending = false,
  onBack,
  onClose,
}: EditScheduleFormProps) {
  const tenant = useAuthStore((state) => state.tenant);
  const tenantTimezone = tenant?.timezone || "America/New_York";

  const currentTimeOfDay = recurrenceData?.timeOfDay || "09:00";
  const originalDaysToComplete = recurrenceData?.daysToComplete ?? 0;
  const frequencyFlags = getFrequencyFlags(recurrenceData?.frequency);

  const isMonthlyAnchored = [
    "MONTHLY",
    "EVERY_3_MONTHS",
    "EVERY_6_MONTHS",
    "YEARLY",
  ].includes(recurrenceData?.frequency || "");
  const hasGeneratedInstances = (occurrenceCount ?? 0) > 0;
  const scheduleLocked = isMonthlyAnchored && hasGeneratedInstances;

  const [selectedTime, setSelectedTime] = useState(currentTimeOfDay);
  const [selectedCreationDate, setSelectedCreationDate] = useState(() => {
    if (frequencyFlags.usesDaysToComplete && recurrenceData?.nextOccurrence) {
      return dayjs(recurrenceData.nextOccurrence)
        .tz(tenantTimezone)
        .format("YYYY-MM-DD");
    }
    return "";
  });
  const [selectedDaysToComplete, setSelectedDaysToComplete] = useState(
    originalDaysToComplete,
  );

  const currentSchedule = formatRecurrenceSummary(
    recurrenceData,
    isParent,
    true,
    tenantTimezone,
  );

  const frequencyDisplay = formatFrequencyLabel(
    recurrenceData?.frequency || "DAILY",
  );

  const hasTimeChanged = !scheduleLocked && selectedTime !== currentTimeOfDay;

  const hasCreationDateChanged = (() => {
    if (
      !frequencyFlags.usesDaysToComplete ||
      scheduleLocked ||
      !recurrenceData?.nextOccurrence
    )
      return false;
    const original = dayjs(recurrenceData.nextOccurrence)
      .tz(tenantTimezone)
      .format("YYYY-MM-DD");
    return original !== selectedCreationDate;
  })();

  const hasDaysToCompleteChanged =
    frequencyFlags.usesDaysToComplete &&
    selectedDaysToComplete !== originalDaysToComplete;

  const hasChanged = frequencyFlags.isHourly
    ? false
    : frequencyFlags.usesDaysToComplete
      ? hasCreationDateChanged || hasTimeChanged || hasDaysToCompleteChanged
      : hasTimeChanged;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasChanged) return;

    try {
      const effectiveDate = dayjs().toISOString();
      const newCreationDateISO =
        frequencyFlags.usesDaysToComplete && !scheduleLocked
          ? dayjs(selectedCreationDate).startOf("day").toISOString()
          : undefined;
      const newDaysToComplete = hasDaysToCompleteChanged
        ? selectedDaysToComplete
        : undefined;

      await onSubmit({
        timeOfDay: selectedTime,
        effectiveDate,
        newCreationDate: newCreationDateISO,
        newDaysToComplete,
      });

      onClose();
    } catch (error) {
      console.error("Failed to update schedule:", error);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Current Schedule */}
      <div className="rounded-lg border bg-blue-500/10 p-4 flex items-start gap-3">
        <Calendar className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5" />
        <div className="flex-1">
          <p className="text-xs font-medium text-blue-600 dark:text-blue-400 uppercase tracking-wide mb-1">
            Current Schedule
          </p>
          <p className="text-sm font-semibold text-foreground">
            {currentSchedule}
          </p>
        </div>
      </div>

      {/* Frequency - Locked */}
      <div className="space-y-2">
        <Label
          htmlFor="frequency"
          className="text-sm font-medium text-foreground"
        >
          Frequency
        </Label>
        <div className="flex items-center gap-2 px-4 py-3 border rounded-lg bg-muted/50">
          <span className="text-sm text-muted-foreground flex-1">
            {frequencyDisplay}
          </span>
          <Lock className="h-4 w-4 text-muted-foreground/70" />
        </div>
      </div>

      {/* Time - Hidden for HOURLY */}
      {!frequencyFlags.isHourly && (
        <div className="space-y-2">
          <Label htmlFor="time" className="text-sm font-medium text-foreground">
            Time
          </Label>
          <div className="relative">
            <Input
              id="time"
              type="time"
              value={selectedTime}
              onChange={(e) => setSelectedTime(e.target.value)}
              disabled={scheduleLocked}
              className="pl-4 pr-10"
            />
            {scheduleLocked ? (
              <Lock className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/70 pointer-events-none" />
            ) : (
              <Clock className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/70 pointer-events-none" />
            )}
          </div>
        </div>
      )}

      {/* Creation Date - Only for non-daily frequencies */}
      {frequencyFlags.usesDaysToComplete && (
        <>
          <div className="space-y-2">
            <Label
              htmlFor="creationDate"
              className="text-sm font-medium text-foreground"
            >
              Creation Date
            </Label>
            <div className="relative">
              <Input
                id="creationDate"
                type="date"
                value={selectedCreationDate}
                onChange={(e) => setSelectedCreationDate(e.target.value)}
                disabled={scheduleLocked}
                className="pl-4 pr-10"
              />
              {scheduleLocked ? (
                <Lock className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/70 pointer-events-none" />
              ) : (
                <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/70 pointer-events-none" />
              )}
            </div>
            {scheduleLocked && (
              <p className="text-xs text-muted-foreground">
                Creation date cannot be changed after instances have been
                generated.
              </p>
            )}
          </div>

          {/* Days to Complete */}
          <div className="space-y-2">
            <Label
              htmlFor="daysToComplete"
              className="text-sm font-medium text-foreground"
            >
              Days to complete
            </Label>
            <div className="flex items-center gap-2">
              <Input
                id="daysToComplete"
                type="number"
                min={0}
                max={365}
                value={selectedDaysToComplete}
                onChange={(e) => {
                  const raw = e.target.value;
                  if (raw === "") {
                    setSelectedDaysToComplete(0);
                    return;
                  }
                  const num = parseInt(raw, 10);
                  if (!isNaN(num) && num >= 0 && num <= 365) {
                    setSelectedDaysToComplete(num);
                  }
                }}
                className="w-24"
              />
              <span className="text-sm text-muted-foreground">
                {selectedDaysToComplete === 0
                  ? "Due same day"
                  : selectedDaysToComplete === 1
                    ? "day to complete"
                    : "days to complete"}
              </span>
            </div>
          </div>
        </>
      )}

      {/* Apply Changes Info */}
      <div className="rounded-lg border bg-blue-500/10 p-4 space-y-3">
        <p className="text-sm font-medium text-foreground">Apply changes to:</p>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-surface">
            This and all future instances
          </Badge>
        </div>
        <div className="flex items-start gap-2 text-xs text-muted-foreground">
          <Info className="h-4 w-4 mt-0.5 flex-shrink-0" />
          <p>
            Changes apply to {dayjs().format("MMMM D, YYYY")} and all future
            occurrences. Past instances will not be affected.
          </p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={onBack}
          className="flex-1"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={!hasChanged || isPending}
          className="flex-1"
        >
          {isPending ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </form>
  );
}
