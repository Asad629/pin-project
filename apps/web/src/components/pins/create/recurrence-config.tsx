"use client";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { RecurrenceConfig } from "@/lib/forms/pin";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { CalendarIcon, Calendar as CalendarLucide, Info } from "lucide-react";
import { HourPicker } from "./hour-picker";

interface RecurrenceConfigProps {
  value: RecurrenceConfig;
  onChange: (config: RecurrenceConfig) => void;
  errors?: Record<string, string>;
}

const FREQUENCY_OPTIONS = [
  { value: "HOURLY", label: "Hourly" },
  { value: "DAILY", label: "Daily" },
  { value: "WEEKLY", label: "Weekly" },
  { value: "BIWEEKLY", label: "Biweekly" },
  { value: "MONTHLY", label: "Monthly" },
  { value: "EVERY_3_MONTHS", label: "Every 3 Months" },
  { value: "EVERY_6_MONTHS", label: "Every 6 Months" },
  { value: "YEARLY", label: "Yearly" },
];

const MAX_DAYS_TO_COMPLETE: Record<string, number> = {
  WEEKLY: 7,
  BIWEEKLY: 14,
  MONTHLY: 30,
  EVERY_3_MONTHS: 90,
  EVERY_6_MONTHS: 180,
  YEARLY: 365,
};

export function RecurrenceConfigComponent({
  value,
  onChange,
  errors,
}: RecurrenceConfigProps) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const handleEnabledChange = (checked: boolean) => {
    onChange({ ...value, enabled: checked });
  };

  const handleFrequencyChange = (frequency: RecurrenceConfig["frequency"]) => {
    const defaults: Partial<RecurrenceConfig> = {
      daysToComplete:
        frequency === "HOURLY" || frequency === "DAILY" ? undefined : 1,
    };
    onChange({ ...value, frequency, ...defaults });
  };

  const handleFieldChange = (
    field: keyof RecurrenceConfig,
    fieldValue: RecurrenceConfig[keyof RecurrenceConfig],
  ) => {
    onChange({ ...value, [field]: fieldValue });
  };

  const isHourly = value.frequency === "HOURLY";
  const isDaily = value.frequency === "DAILY";
  const showTime = !isHourly && value.enabled;
  const showDaysToComplete = !isHourly && !isDaily;
  const maxDays = MAX_DAYS_TO_COMPLETE[value.frequency] ?? 365;

  const generateScheduleSummary = () => {
    if (!value.enabled) return null;

    const freq = FREQUENCY_OPTIONS.find(
      (o) => o.value === value.frequency,
    )?.label.toLowerCase();
    const parts = [`Repeats ${freq}`];

    if (isHourly && value.hourlyStartTime && value.hourlyEndTime) {
      parts.push(`from ${value.hourlyStartTime} to ${value.hourlyEndTime}`);
    } else if (value.time) {
      parts.push(`at ${value.time}`);
    }

    if (value.firstOccurrenceDate) {
      parts.push(
        `starting ${format(value.firstOccurrenceDate, "MMM d, yyyy")}`,
      );
    }

    if (
      showDaysToComplete &&
      value.daysToComplete !== undefined &&
      value.daysToComplete > 0
    ) {
      parts.push(
        `(${value.daysToComplete} day${value.daysToComplete > 1 ? "s" : ""} to complete)`,
      );
    }

    return parts.join(" ");
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-2">
        <Checkbox
          id="recurring"
          checked={value.enabled}
          onCheckedChange={handleEnabledChange}
        />
        <Label htmlFor="recurring" className="font-medium">
          Make this a recurring pin
        </Label>
      </div>

      {value.enabled && (
        <div className="border rounded-lg p-4 space-y-4">
          {/* Header */}
          <div className="flex items-center gap-2">
            <CalendarLucide className="h-4 w-4 text-primary" />
            <span className="text-sm font-semibold">Schedule Settings</span>
          </div>

          {/* Frequency */}
          <div className="space-y-2">
            <Label>Frequency</Label>
            <Select
              value={value.frequency}
              onValueChange={(val) =>
                handleFrequencyChange(val as RecurrenceConfig["frequency"])
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {FREQUENCY_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* First Occurrence Date — all frequencies */}
          <div className="space-y-2">
            <Label>When should the first pin be created?</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !value.firstOccurrenceDate && "text-muted-foreground",
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {value.firstOccurrenceDate
                    ? format(value.firstOccurrenceDate, "PPP")
                    : "Pick a date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={value.firstOccurrenceDate || undefined}
                  disabled={{ before: today }}
                  onSelect={(date) =>
                    handleFieldChange("firstOccurrenceDate", date || null)
                  }
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          {/* Hourly Fields */}
          {isHourly && (
            <>
              <div className="space-y-2">
                <Label htmlFor="hourlyStartTime">
                  Start time (first pin of the day)
                </Label>
                <HourPicker
                  value={value.hourlyStartTime}
                  onChange={(time) =>
                    handleFieldChange("hourlyStartTime", time)
                  }
                  placeholder="Select start hour"
                  className={cn(
                    errors?.hourlyStartTime && "border-destructive",
                  )}
                />
                {errors?.hourlyStartTime && (
                  <p className="text-xs text-destructive">
                    {errors.hourlyStartTime}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="hourlyEndTime">
                  End time (last pin of the day)
                </Label>
                <HourPicker
                  value={value.hourlyEndTime}
                  onChange={(time) => handleFieldChange("hourlyEndTime", time)}
                  placeholder="Select end hour"
                  className={cn(errors?.hourlyEndTime && "border-destructive")}
                />
                {errors?.hourlyEndTime && (
                  <p className="text-xs text-destructive">
                    {errors.hourlyEndTime}
                  </p>
                )}
              </div>
            </>
          )}

          {/* Time — all except hourly */}
          {showTime && (
            <div className="space-y-2">
              <Label htmlFor="time">Time</Label>
              <Input
                id="time"
                type="time"
                value={value.time}
                onChange={(e) => handleFieldChange("time", e.target.value)}
              />
            </div>
          )}

          {/* Days to Complete — weekly and above */}
          {showDaysToComplete && (
            <div className="space-y-2">
              <Label htmlFor="daysToComplete">Days to complete</Label>
              <Input
                id="daysToComplete"
                type="number"
                min="0"
                max={maxDays}
                placeholder="0"
                value={value.daysToComplete ?? ""}
                onChange={(e) =>
                  handleFieldChange(
                    "daysToComplete",
                    e.target.value ? parseInt(e.target.value) : undefined,
                  )
                }
              />
              <p className="text-xs text-muted-foreground">
                How many days after creation to complete (max {maxDays})
              </p>
            </div>
          )}

          {/* Schedule Summary */}
          {generateScheduleSummary() && (
            <div className="flex items-start gap-3 p-3 bg-primary/5 border border-primary/20 rounded-md">
              <Info className="h-4 w-4 text-primary mt-0.5 shrink-0" />
              <p className="text-xs text-primary flex-1">
                {generateScheduleSummary()}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
