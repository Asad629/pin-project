"use client";

import { AssigneeSelector } from "@/components/pins/create/assignee-selector";
import { ChecklistEditor } from "@/components/pins/create/checklist-editor";
import { EquipmentSelector } from "@/components/pins/create/equipment-selector";
import { FollowersSelector } from "@/components/pins/create/followers-selector";
import { GroupSelector } from "@/components/pins/create/group-selector";
import { HourPicker } from "@/components/pins/create/hour-picker";
import { LinkEquipmentAtLocationDialog } from "@/components/pins/create/link-equipment-at-location-dialog";
import { LocationPickerDialog } from "@/components/shared/dialogs/location-picker-dialog";
import { FormActionBar } from "@/components/shared/form-action-bar";
import { useLocationSubmit } from "@/components/shared/hooks/use-location-submit";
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
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import type { CreatePinFormData } from "@/lib/forms/pin";
import { RecurrenceConfig } from "@/lib/forms/pin";
import { useAuthStore } from "@/lib/stores/auth-store";
import {
  useCreatePinActions,
  useCreatePinStore,
} from "@/lib/stores/create-pin-store";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { CalendarIcon, Info, Lock } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";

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

export function CreateSeriesForm() {
  const router = useRouter();
  const currentUser = useAuthStore((state) => state.user);
  const formState = useCreatePinStore();
  const actions = useCreatePinActions();

  const [toggles, setToggles] = useState({
    equipment: false,
    checklist: false,
    group: false,
    private: false,
  });

  const setToggle = (field: keyof typeof toggles, value: boolean) => {
    setToggles((prev) => ({ ...prev, [field]: value }));
  };

  const {
    formState: { errors, isDirty },
    setValue,
    setError,
    clearErrors,
    control,
  } = useForm<CreatePinFormData>({
    defaultValues: {
      ...formState,
      recurrence: {
        ...formState.recurrence,
        enabled: true,
      },
    },
  });

  // Enable recurrence by default for series creation
  useEffect(() => {
    const defaultRecurrence: RecurrenceConfig = {
      enabled: true,
      frequency: "DAILY",
      time: "09:00",
      timezone:
        Intl.DateTimeFormat().resolvedOptions().timeZone || "America/New_York",
    };
    actions.setRecurrence(defaultRecurrence);
    setValue("recurrence", defaultRecurrence);
  }, [actions, setValue]);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  const title = useWatch({ control, name: "title" });
  const assignee = useWatch({ control, name: "assignee" });
  const description = useWatch({ control, name: "description" });
  const isPrivate = useWatch({ control, name: "isPrivate" });
  const equipment = useWatch({ control, name: "equipment" });
  const checklistItems = useWatch({ control, name: "checklistItems" });
  const followers = useWatch({ control, name: "followers" });
  const group = useWatch({ control, name: "group" });
  const recurrence = useWatch({ control, name: "recurrence" });
  const location = useWatch({ control, name: "location" });

  const disabledFollowerIds = currentUser
    ? [currentUser.id, assignee?.user?.id].filter((id): id is string =>
        Boolean(id),
      )
    : [];

  useEffect(() => {
    if (currentUser && followers.length === 0) {
      actions.setFollowers([currentUser]);
      setValue("followers", [currentUser]);
    }
  }, [currentUser, actions, followers.length, setValue]);

  const equipmentLocation =
    equipment?.coordinates && equipment?.levelId
      ? {
          coordinates: equipment.coordinates,
          levelId: equipment.levelId,
          mappedinLocationId: equipment.location?.mappedinLocationId || null,
        }
      : null;

  const hasEquipmentLocation = !!equipmentLocation;

  const validateForm = () => {
    clearErrors();
    const validationErrors: string[] = [];
    let firstErrorField: string | null = null;

    if (!title?.trim()) {
      setError("title", { type: "manual", message: "Title is required" });
      validationErrors.push("Title is required");
      if (!firstErrorField) firstErrorField = "title";
    }
    if (!assignee) {
      setError("assignee", { type: "manual", message: "Assignee is required" });
      validationErrors.push("Assignee is required");
      if (!firstErrorField) firstErrorField = "assignee";
    }
    if (recurrence.enabled && !recurrence.firstOccurrenceDate) {
      setError("recurrence", {
        type: "manual",
        message: "First occurrence date is required",
      });
      validationErrors.push("First occurrence date is required");
      if (!firstErrorField) firstErrorField = "recurrence";
    }

    if (firstErrorField) {
      document
        .getElementById(firstErrorField)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    return validationErrors;
  };

  const {
    isPending,
    locationDialogOpen,
    setLocationDialogOpen,
    pendingEquipmentLink,
    setPendingEquipmentLink,
    isLoadingLocationEquipment,
    submitWithLocation,
    handleLocationSubmit,
    handleEquipmentSubmit,
    handleOpenLocationPicker,
  } = useLocationSubmit({
    currentUserId: currentUser?.id,
    equipment,
    equipmentLocation,
    buildFormData: (locationData, equipmentOverride) => ({
      ...formState,
      title,
      assignee,
      description,
      urgent: false,
      isPrivate,
      dueDate: null,
      equipment:
        equipmentOverride !== undefined ? equipmentOverride : equipment,
      inventory: null,
      checklistItems,
      tags: [],
      followers,
      group,
      recurrence,
      mediaIds: [],
      location: locationData,
    }),
    additionalValidation: validateForm,
    onSuccess: () => actions.reset(),
  });

  const handleCancel = () => {
    if (isDirty) {
      const confirmed = window.confirm(
        "You have unsaved changes. Are you sure you want to cancel?",
      );
      if (!confirmed) return;
    }
    actions.reset();
    router.back();
  };

  return (
    <div className="space-y-6">
      {/* Primary Fields */}
      <div className="bg-surface rounded-lg border p-6 space-y-6">
        {/* Title */}
        <div className="space-y-2">
          <Label htmlFor="title">
            Series Title <span className="text-destructive">*</span>
          </Label>
          <Input
            id="title"
            placeholder="Enter series title..."
            value={title}
            onChange={(e) => {
              actions.setTitle(e.target.value);
              setValue("title", e.target.value, { shouldValidate: true });
            }}
            className={cn(errors.title && "border-destructive")}
            autoFocus
          />
          {errors.title && (
            <p className="text-sm text-destructive">{errors.title.message}</p>
          )}
        </div>

        {/* Description */}
        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            placeholder="Add a description..."
            rows={3}
            value={description}
            onChange={(e) => {
              actions.setDescription(e.target.value);
              setValue("description", e.target.value);
            }}
          />
        </div>

        <Separator />

        {/* Assignee */}
        <div id="assignee">
          <AssigneeSelector
            value={assignee}
            onChange={(val) => {
              actions.setAssignee(val);
              setValue("assignee", val, { shouldValidate: true });
            }}
            error={errors.assignee?.message}
          />
        </div>

        {/* Followers */}
        <FollowersSelector
          value={followers}
          onChange={(val) => {
            actions.setFollowers(val);
            setValue("followers", val);
          }}
          disabledIds={disabledFollowerIds}
        />
      </div>

      {/* Schedule */}
      <div
        id="recurrence"
        className="bg-surface rounded-lg border p-6 space-y-5"
      >
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Schedule
        </p>

        {/* Frequency */}
        <div className="space-y-2">
          <Label>
            Frequency <span className="text-destructive">*</span>
          </Label>
          <Select
            value={recurrence.frequency}
            onValueChange={(val) => {
              const freq = val as RecurrenceConfig["frequency"];
              const defaults: Partial<RecurrenceConfig> = {
                daysToComplete:
                  freq === "HOURLY" || freq === "DAILY" ? undefined : 1,
              };
              const updated = {
                ...recurrence,
                frequency: freq,
                ...defaults,
                enabled: true,
              };
              actions.setRecurrence(updated);
              setValue("recurrence", updated);
            }}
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

        {/* First Occurrence Date */}
        <div className="space-y-2">
          <Label>
            First occurrence <span className="text-destructive">*</span>
          </Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-full justify-start text-left font-normal",
                  !recurrence.firstOccurrenceDate && "text-muted-foreground",
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {recurrence.firstOccurrenceDate
                  ? format(recurrence.firstOccurrenceDate, "PPP")
                  : "Pick a date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar
                mode="single"
                selected={recurrence.firstOccurrenceDate || undefined}
                disabled={{ before: new Date() }}
                onSelect={(date) => {
                  const updated = {
                    ...recurrence,
                    firstOccurrenceDate: date || null,
                    enabled: true,
                  };
                  actions.setRecurrence(updated);
                  setValue("recurrence", updated);
                }}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>

        {/* Hourly: Start/End time */}
        {recurrence.frequency === "HOURLY" && (
          <>
            <div className="space-y-2">
              <Label>Start time (first pin of the day)</Label>
              <HourPicker
                value={recurrence.hourlyStartTime}
                onChange={(time) => {
                  const updated = {
                    ...recurrence,
                    hourlyStartTime: time,
                    enabled: true,
                  };
                  actions.setRecurrence(updated);
                  setValue("recurrence", updated);
                }}
                placeholder="Select start hour"
              />
            </div>
            <div className="space-y-2">
              <Label>End time (last pin of the day)</Label>
              <HourPicker
                value={recurrence.hourlyEndTime}
                onChange={(time) => {
                  const updated = {
                    ...recurrence,
                    hourlyEndTime: time,
                    enabled: true,
                  };
                  actions.setRecurrence(updated);
                  setValue("recurrence", updated);
                }}
                placeholder="Select end hour"
              />
            </div>
          </>
        )}

        {/* Time — non-hourly */}
        {recurrence.frequency !== "HOURLY" && (
          <div className="space-y-2">
            <Label>Time</Label>
            <Input
              type="time"
              value={recurrence.time}
              onChange={(e) => {
                const updated = {
                  ...recurrence,
                  time: e.target.value,
                  enabled: true,
                };
                actions.setRecurrence(updated);
                setValue("recurrence", updated);
              }}
            />
          </div>
        )}

        {/* Days to Complete — weekly and above */}
        {recurrence.frequency !== "HOURLY" &&
          recurrence.frequency !== "DAILY" && (
            <div className="space-y-2">
              <Label>Days to complete</Label>
              <Input
                type="number"
                min="0"
                max={365}
                placeholder="0"
                value={recurrence.daysToComplete ?? ""}
                onChange={(e) => {
                  const updated = {
                    ...recurrence,
                    daysToComplete: e.target.value
                      ? parseInt(e.target.value)
                      : undefined,
                    enabled: true,
                  };
                  actions.setRecurrence(updated);
                  setValue("recurrence", updated);
                }}
              />
              <p className="text-xs text-muted-foreground">
                How many days after creation to complete
              </p>
            </div>
          )}

        {/* Schedule Summary */}
        {recurrence.firstOccurrenceDate && (
          <div className="flex items-start gap-3 p-3 bg-primary/5 border border-primary/20 rounded-md">
            <Info className="h-4 w-4 text-primary mt-0.5 shrink-0" />
            <p className="text-xs text-primary flex-1">
              Repeats{" "}
              {FREQUENCY_OPTIONS.find(
                (o) => o.value === recurrence.frequency,
              )?.label.toLowerCase()}
              {recurrence.time &&
                recurrence.frequency !== "HOURLY" &&
                ` at ${recurrence.time}`}
              {recurrence.frequency === "HOURLY" &&
                recurrence.hourlyStartTime &&
                recurrence.hourlyEndTime &&
                ` from ${recurrence.hourlyStartTime} to ${recurrence.hourlyEndTime}`}
              {` starting ${format(recurrence.firstOccurrenceDate, "MMM d, yyyy")}`}
              {recurrence.daysToComplete &&
                recurrence.daysToComplete > 0 &&
                ` (${recurrence.daysToComplete} day${recurrence.daysToComplete > 1 ? "s" : ""} to complete)`}
            </p>
          </div>
        )}
      </div>

      {/* Optional Details */}
      <div className="bg-surface rounded-lg border p-6 space-y-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Optional Details
        </p>

        {/* Equipment */}
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="toggle-equipment"
              checked={toggles.equipment}
              onCheckedChange={(checked) => {
                setToggle("equipment", !!checked);
                if (!checked) {
                  actions.setEquipment(null);
                  setValue("equipment", null);
                }
              }}
            />
            <Label
              htmlFor="toggle-equipment"
              className="font-normal cursor-pointer"
            >
              Link equipment
            </Label>
          </div>
          {toggles.equipment && (
            <div className="pl-6">
              <EquipmentSelector
                value={equipment}
                onChange={(val) => {
                  actions.setEquipment(val);
                  setValue("equipment", val);
                }}
                locationId={location?.levelId}
              />
            </div>
          )}
        </div>

        <Separator />

        {/* Checklist */}
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="toggle-checklist"
              checked={toggles.checklist}
              onCheckedChange={(checked) => setToggle("checklist", !!checked)}
            />
            <Label
              htmlFor="toggle-checklist"
              className="font-normal cursor-pointer"
            >
              Add checklist
            </Label>
          </div>
          {toggles.checklist && (
            <div className="pl-6">
              <ChecklistEditor
                items={checklistItems}
                onChange={(items) => {
                  items.forEach((item) => {
                    if (!checklistItems.find((i) => i.id === item.id)) {
                      actions.addChecklistItem(item.text);
                    }
                  });
                  setValue("checklistItems", items);
                }}
              />
            </div>
          )}
        </div>

        <Separator />

        {/* Group */}
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="toggle-group"
              checked={toggles.group}
              onCheckedChange={(checked) => {
                setToggle("group", !!checked);
                if (!checked) {
                  actions.setGroup(null);
                  setValue("group", null);
                }
              }}
            />
            <Label
              htmlFor="toggle-group"
              className="font-normal cursor-pointer"
            >
              Add to group
            </Label>
          </div>
          {toggles.group && (
            <div className="pl-6">
              <GroupSelector
                value={group}
                onChange={(val) => {
                  actions.setGroup(val);
                  setValue("group", val);
                }}
              />
            </div>
          )}
        </div>

        <Separator />

        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="isPrivate"
              checked={isPrivate}
              onCheckedChange={(checked) => {
                actions.togglePrivate();
                setValue("isPrivate", checked as boolean);
              }}
            />
            <Label
              htmlFor="isPrivate"
              className="font-normal cursor-pointer flex items-center gap-2"
            >
              <Lock className="h-4 w-4" />
              Make private
            </Label>
          </div>
          {isPrivate && (
            <p className="text-xs text-muted-foreground">
              Private pins are only visible to you and the assignee
            </p>
          )}
        </div>
      </div>

      <FormActionBar
        hasEquipmentLocation={hasEquipmentLocation}
        equipment={equipment}
        isPending={isPending}
        submitLabel="Create Series"
        onCancel={handleCancel}
        onEquipmentSubmit={handleEquipmentSubmit}
        onSelectLocation={handleOpenLocationPicker}
      />

      {/* Location Picker Dialog */}
      <LocationPickerDialog
        open={locationDialogOpen}
        onOpenChange={setLocationDialogOpen}
        onSubmit={handleLocationSubmit}
        marker={{ type: "pin", department: assignee?.assignedToDepartment }}
        isSubmitting={isPending || isLoadingLocationEquipment}
      />

      {/* Link Equipment at Location Dialog */}
      <LinkEquipmentAtLocationDialog
        open={!!pendingEquipmentLink}
        onOpenChange={(open) => {
          if (!open) setPendingEquipmentLink(null);
        }}
        equipment={pendingEquipmentLink?.equipment ?? []}
        locationName={pendingEquipmentLink?.equipment[0]?.location?.name ?? ""}
        isLoading={isLoadingLocationEquipment}
        isSubmitting={isPending}
        onSelect={async (selectedEquipment) => {
          if (pendingEquipmentLink) {
            actions.setEquipment(selectedEquipment);
            setValue("equipment", selectedEquipment);
            submitWithLocation(
              pendingEquipmentLink.location,
              selectedEquipment,
            );
          }
        }}
        onSkip={() => {
          if (pendingEquipmentLink) {
            submitWithLocation(pendingEquipmentLink.location);
          }
          setPendingEquipmentLink(null);
        }}
        hideConditionUpdate
        confirmLabel="Create Series"
      />
    </div>
  );
}
