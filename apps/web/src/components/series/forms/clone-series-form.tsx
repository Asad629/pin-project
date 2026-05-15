"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatRecurrenceSummary } from "@/lib/recurring-utils";
import { useAuthStore } from "@/lib/stores/auth-store";
import { getFullName } from "@/lib/utils";
import type { PinRecurrenceData } from "@pin/contracts/entities";
import type { RecurrenceFrequency } from "@pin/contracts/pins";
import type { CloneSeriesRequest } from "@pin/contracts/series";
import dayjs from "dayjs";
import {
  Calendar,
  CheckSquare,
  ChevronDown,
  Clock,
  Copy,
  Info,
  MapPin,
  Plus,
  RefreshCw,
  Trash2,
  User,
  Wrench,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

interface CloneSeriesSource {
  title: string;
  description?: string | null;
  coordinates?: string | null;
  levelId?: string | null;
  departmentId?: string;
  equipmentId?: string | null;
  assignee?: {
    id: string;
    firstName: string;
    lastName: string;
    departmentId?: string;
    department?: { name: string } | null;
  } | null;
  department?: { name: string } | null;
  location?: { name: string; mappedinLocationId?: string | null } | null;
  equipment?: { id: string; name: string } | null;
  checklistItems?: Array<{ text: string }>;
}

interface CloneSeriesFormProps {
  source: CloneSeriesSource;
  recurrenceData: PinRecurrenceData | null | undefined;
  isParent?: boolean;
  onSubmit: (data: CloneSeriesRequest) => Promise<unknown>;
  isPending?: boolean;
  onBack: () => void;
  onClose: () => void;
}

const FREQUENCY_OPTIONS: { value: RecurrenceFrequency; label: string }[] = [
  { value: "HOURLY", label: "Hourly" },
  { value: "DAILY", label: "Daily" },
  { value: "WEEKLY", label: "Weekly" },
  { value: "BIWEEKLY", label: "Biweekly" },
  { value: "MONTHLY", label: "Monthly" },
  { value: "EVERY_3_MONTHS", label: "Every 3 Months" },
  { value: "EVERY_6_MONTHS", label: "Every 6 Months" },
  { value: "YEARLY", label: "Yearly" },
];

interface ChecklistItem {
  id: string;
  text: string;
}

export function CloneSeriesForm({
  source,
  recurrenceData,
  isParent = true,
  onSubmit,
  isPending = false,
  onBack,
  onClose,
}: CloneSeriesFormProps) {
  const router = useRouter();
  const tenant = useAuthStore((state) => state.tenant);
  const tenantTimezone = tenant?.timezone || "America/New_York";

  // Form state
  const [pinName, setPinName] = useState(`${source.title} (Clone)`);
  const [frequency, setFrequency] = useState<RecurrenceFrequency>(
    recurrenceData?.frequency || "DAILY",
  );
  const [time, setTime] = useState(recurrenceData?.timeOfDay || "09:00");
  const [firstOccurrenceDate, setFirstOccurrenceDate] = useState(
    dayjs().format("YYYY-MM-DD"),
  );
  const [daysToComplete, setDaysToComplete] = useState(
    recurrenceData?.daysToComplete ?? 0,
  );
  const [hourlyStartTime, setHourlyStartTime] = useState(
    recurrenceData?.hourlyStartTime || "09:00",
  );
  const [hourlyEndTime, setHourlyEndTime] = useState(
    recurrenceData?.hourlyEndTime || "17:00",
  );
  const [checklistItems, setChecklistItems] = useState<ChecklistItem[]>(() =>
    (source.checklistItems || []).map((item, index) => ({
      id: `clone-${Date.now()}-${index}`,
      text: item.text,
    })),
  );
  const [checklistOpen, setChecklistOpen] = useState(
    (source.checklistItems?.length || 0) > 0,
  );

  const scheduleSummary = formatRecurrenceSummary(
    recurrenceData,
    isParent,
    true,
    tenantTimezone,
  );

  const assigneeText =
    (source.assignee ? getFullName(source.assignee) : null) ||
    source.department?.name ||
    "Unassigned";
  const locationText = source.location?.name || "No location";
  const equipmentText = source.equipment?.name || "No equipment";

  const isHourly = frequency === "HOURLY";
  const isDaily = frequency === "DAILY";
  const isNonDaily = [
    "WEEKLY",
    "BIWEEKLY",
    "MONTHLY",
    "EVERY_3_MONTHS",
    "EVERY_6_MONTHS",
    "YEARLY",
  ].includes(frequency);

  const addChecklistItem = () => {
    setChecklistItems([
      ...checklistItems,
      { id: `clone-${Date.now()}-${Math.random()}`, text: "" },
    ]);
  };

  const updateChecklistItem = (id: string, text: string) => {
    setChecklistItems(
      checklistItems.map((item) => (item.id === id ? { ...item, text } : item)),
    );
  };

  const removeChecklistItem = (id: string) => {
    setChecklistItems(checklistItems.filter((item) => item.id !== id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const cloneData: CloneSeriesRequest = {
        title: pinName.trim(),
        location: source.location
          ? {
              coordinates: source.coordinates ?? undefined,
              locationName: source.location.name,
              mappedinLocationId:
                source.location.mappedinLocationId ?? undefined,
              levelId: source.levelId ?? undefined,
            }
          : null,
        equipmentId: source.equipment?.id || source.equipmentId || null,
        assignee: source.assignee
          ? {
              userId: source.assignee.id,
              userName: getFullName(source.assignee),
              departmentId: source.departmentId,
            }
          : {
              departmentId: source.departmentId,
              departmentName: source.department?.name,
            },
        recurrence: {
          frequency,
          time,
          firstOccurrenceDate: dayjs(firstOccurrenceDate).toISOString(),
          daysToComplete: isNonDaily ? daysToComplete : 0,
          hourlyStartTime: isHourly ? hourlyStartTime : undefined,
          hourlyEndTime: isHourly ? hourlyEndTime : undefined,
          endDateTime: null,
          timezone: recurrenceData?.timezone || tenantTimezone,
        },
        checklistItems: checklistItems
          .filter((item) => item.text.trim())
          .map((item) => item.text),
      };

      const result = await onSubmit(cloneData);

      onClose();

      toast.success("Series cloned successfully", {
        action: {
          label: "View Details",
          onClick: () => {
            const newId = (result as { data?: { id?: string } })?.data?.id;
            if (newId) router.push(`/pins/${newId}`);
          },
        },
      });
    } catch (error) {
      console.error("Failed to clone series:", error);
      toast.error("Failed to clone pin. Please try again.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Cloning From Card */}
      <div className="rounded-lg border bg-blue-500/10 p-4 flex items-start gap-3">
        <Copy className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-blue-600 dark:text-blue-400 uppercase tracking-wide mb-1">
            Cloning From
          </p>
          <p className="text-sm font-semibold text-foreground truncate">
            {source.title}
          </p>
          <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
            {scheduleSummary}
          </p>
        </div>
      </div>

      {/* Pin Title */}
      <div className="space-y-2">
        <Label
          htmlFor="pinName"
          className="text-sm font-medium text-foreground"
        >
          Pin Title <span className="text-red-500">*</span>
        </Label>
        <Input
          id="pinName"
          value={pinName}
          onChange={(e) => setPinName(e.target.value)}
          placeholder="Enter pin name"
          required
        />
      </div>

      {/* Schedule Settings */}
      <div className="space-y-4 rounded-lg border p-4">
        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
          <Calendar className="h-4 w-4" />
          Schedule Settings
        </h3>

        {/* Frequency */}
        <div className="space-y-2">
          <Label
            htmlFor="frequency"
            className="text-sm font-medium text-foreground"
          >
            Frequency
          </Label>
          <Select
            value={frequency}
            onValueChange={(value) =>
              setFrequency(value as RecurrenceFrequency)
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {FREQUENCY_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Time (for DAILY) */}
        {isDaily && (
          <div className="space-y-2">
            <Label
              htmlFor="time"
              className="text-sm font-medium text-foreground"
            >
              Time
            </Label>
            <div className="relative">
              <Input
                id="time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
              />
              <Clock className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/70 pointer-events-none" />
            </div>
          </div>
        )}

        {/* First Occurrence Date — all frequencies */}
        <div className="space-y-2">
          <Label
            htmlFor="firstOccurrence"
            className="text-sm font-medium text-foreground"
          >
            First Pin Date
          </Label>
          <Input
            id="firstOccurrence"
            type="date"
            value={firstOccurrenceDate}
            onChange={(e) => setFirstOccurrenceDate(e.target.value)}
          />
        </div>

        {/* Hourly Time Range */}
        {isHourly && (
          <>
            <div className="space-y-2">
              <Label
                htmlFor="hourlyStart"
                className="text-sm font-medium text-foreground"
              >
                Start Time
              </Label>
              <Input
                id="hourlyStart"
                type="time"
                value={hourlyStartTime}
                onChange={(e) => setHourlyStartTime(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label
                htmlFor="hourlyEnd"
                className="text-sm font-medium text-foreground"
              >
                End Time
              </Label>
              <Input
                id="hourlyEnd"
                type="time"
                value={hourlyEndTime}
                onChange={(e) => setHourlyEndTime(e.target.value)}
              />
            </div>
          </>
        )}

        {/* Days to Complete (for weekly and above) */}
        {isNonDaily && (
          <div className="space-y-2">
            <Label
              htmlFor="daysToComplete"
              className="text-sm font-medium text-foreground"
            >
              Days to Complete
            </Label>
            <Input
              id="daysToComplete"
              type="number"
              min="0"
              max="365"
              value={daysToComplete}
              onChange={(e) => setDaysToComplete(parseInt(e.target.value) || 0)}
            />
            <p className="text-xs text-muted-foreground">
              How many days after creation to complete
            </p>
          </div>
        )}
      </div>

      {/* Checklist */}
      <div className="rounded-lg border">
        <button
          type="button"
          onClick={() => setChecklistOpen(!checklistOpen)}
          className="w-full p-4 flex items-center justify-between hover:bg-muted/50 transition-colors"
        >
          <div className="flex items-center gap-2">
            <CheckSquare className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-semibold text-foreground">
              Checklist
            </span>
            {checklistItems.length > 0 && (
              <span className="text-xs bg-muted text-foreground px-2 py-0.5 rounded-full">
                {checklistItems.length}
              </span>
            )}
          </div>
          <ChevronDown
            className={`h-4 w-4 text-muted-foreground transition-transform ${
              checklistOpen ? "rotate-180" : ""
            }`}
          />
        </button>
        {checklistOpen && (
          <div className="p-4 pt-0 space-y-2">
            {checklistItems.length === 0 ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addChecklistItem}
                className="w-full"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add item...
              </Button>
            ) : (
              <>
                {checklistItems.map((item, index) => (
                  <div key={item.id} className="flex items-center gap-2">
                    <div className="h-4 w-4 border-2 border-border rounded flex-shrink-0" />
                    <Input
                      value={item.text}
                      onChange={(e) =>
                        updateChecklistItem(item.id, e.target.value)
                      }
                      placeholder={`Item ${index + 1}`}
                      className="flex-1"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeChecklistItem(item.id)}
                    >
                      <Trash2 className="h-4 w-4 text-muted-foreground" />
                    </Button>
                  </div>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addChecklistItem}
                  className="w-full mt-2"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add item...
                </Button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Assignment (Read-only) */}
      <div className="rounded-lg border p-4 bg-muted/50">
        <div className="flex items-start gap-3">
          <User className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground">Assignment</p>
            <p className="text-xs text-muted-foreground truncate mt-1">
              {assigneeText}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              (Will use same assignment)
            </p>
          </div>
        </div>
      </div>

      {/* Location (Read-only) */}
      <div className="rounded-lg border p-4 bg-muted/50">
        <div className="flex items-start gap-3">
          <MapPin className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground">Location</p>
            <p className="text-xs text-muted-foreground truncate mt-1">
              {locationText}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              (Will use same location)
            </p>
          </div>
        </div>
      </div>

      {/* Equipment (Read-only) */}
      {(source.equipment || source.equipmentId) && (
        <div className="rounded-lg border p-4 bg-muted/50">
          <div className="flex items-start gap-3">
            <Wrench className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground">Equipment</p>
              <p className="text-xs text-muted-foreground truncate mt-1">
                {equipmentText}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                (Will use same equipment)
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Description */}
      {source.description && (
        <div className="rounded-lg border p-4 bg-muted/50">
          <p className="text-sm font-medium text-foreground mb-2">
            Description
          </p>
          <p className="text-sm text-muted-foreground whitespace-pre-wrap">
            {source.description}
          </p>
          <p className="text-xs text-muted-foreground mt-2">
            (Will use same description)
          </p>
        </div>
      )}

      {/* Info Box */}
      <div className="rounded-lg border bg-blue-500/10 p-4 flex items-start gap-3">
        <Info className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
        <div className="flex-1">
          <p className="text-sm text-blue-900 dark:text-blue-200">
            A new recurring pin will be created with the customized settings.
            New instances will be created based on your schedule.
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
          disabled={!pinName.trim() || isPending}
          className="flex-1 bg-green-600 hover:bg-green-700 dark:bg-green-600 dark:hover:bg-green-500"
        >
          <RefreshCw
            className={`h-4 w-4 mr-2 ${isPending ? "animate-spin" : ""}`}
          />
          {isPending ? "Cloning..." : "Clone Series"}
        </Button>
      </div>
    </form>
  );
}
