"use client";

import { useProjectDetails } from "@/components/projects/hooks";
import { ProjectSelectorDialog } from "@/components/projects/project-selector-dialog";
import { AttachmentsSection } from "@/components/shared/attachments";
import { LocationPickerDialog } from "@/components/shared/dialogs/location-picker-dialog";
import { FormActionBar } from "@/components/shared/form-action-bar";
import { useLocationSubmit } from "@/components/shared/hooks/use-location-submit";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { useAlert } from "@/hooks/use-alert";
import { api } from "@/lib/api";
import type { CreatePinFormData } from "@/lib/forms/pin";
import { createPinSchema } from "@/lib/schemas";
import { useAuthStore } from "@/lib/stores/auth-store";
import {
  useCreatePinActions,
  useCreatePinStore,
} from "@/lib/stores/create-pin-store";
import { cn } from "@/lib/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Equipment, Media } from "@pin/contracts/entities";
import { Lock } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { AssigneeSelector } from "./assignee-selector";
import { ChecklistEditor } from "./checklist-editor";
import { DatePicker } from "./date-picker";
import { EquipmentSelector } from "./equipment-selector";
import { FollowersSelector } from "./followers-selector";
import { GroupSelector } from "./group-selector";
import { InventorySelector } from "./inventory-selector";
import { LinkEquipmentAtLocationDialog } from "./link-equipment-at-location-dialog";

interface CreatePinFormProps {
  prefillEquipment?: Equipment | null;
  prefillLocation?: { coordinates?: string; levelId?: string } | null;
  prefillProjectId?: string | null;
}

export function CreatePinForm({
  prefillEquipment,
  prefillLocation,
  prefillProjectId,
}: CreatePinFormProps) {
  const router = useRouter();
  const currentUser = useAuthStore((state) => state.user);
  const formState = useCreatePinStore();
  const actions = useCreatePinActions();
  const { showAlert } = useAlert();
  const [media, setMedia] = useState<Media[]>([]);
  const [projectDialogOpen, setProjectDialogOpen] = useState(false);

  const [toggles, setToggles] = useState({
    dueDate: false,
    media: false,
    equipment: !!prefillEquipment,
    inventory: false,
    checklist: false,
    group: false,
  });
  const setToggle = (field: keyof typeof toggles, value: boolean) =>
    setToggles((prev) => ({ ...prev, [field]: value }));

  const {
    formState: { errors, isDirty },
    setValue,
    setError,
    clearErrors,
    control,
  } = useForm<CreatePinFormData>({
    resolver: zodResolver(createPinSchema),
    defaultValues: formState,
  });

  useEffect(() => {
    if (prefillEquipment) {
      actions.setEquipment(prefillEquipment);
      setValue("equipment", prefillEquipment);
    }
  }, [prefillEquipment, actions, setValue]);

  useEffect(() => {
    if (prefillLocation?.coordinates && prefillLocation?.levelId) {
      const location = {
        coordinates: prefillLocation.coordinates,
        levelId: prefillLocation.levelId,
        mappedinLocationId: null,
      };
      actions.setLocation(location);
      setValue("location", location);
    }
  }, [prefillLocation, actions, setValue]);

  useEffect(() => {
    if (!prefillProjectId) return;

    actions.setProjectId(prefillProjectId);
    setValue("projectId", prefillProjectId);
  }, [prefillProjectId, actions, setValue]);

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

  useEffect(() => {
    if (formState.isPrivate && currentUser && currentUser.departments?.[0]) {
      const privateAssignee = {
        user: currentUser,
        assignedToDepartment: currentUser.departments[0],
      };
      actions.setAssignee(privateAssignee);
      setValue("assignee", privateAssignee);
    }
  }, [formState.isPrivate, currentUser, actions, setValue]);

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

  const title = useWatch({ control, name: "title" });
  const assignee = useWatch({ control, name: "assignee" });
  const location = useWatch({ control, name: "location" });
  const description = useWatch({ control, name: "description" });
  const isPrivate = useWatch({ control, name: "isPrivate" });
  const dueDate = useWatch({ control, name: "dueDate" });
  const equipment = useWatch({ control, name: "equipment" });
  const inventory = useWatch({ control, name: "inventory" });
  const checklistItems = useWatch({ control, name: "checklistItems" });
  const tags = useWatch({ control, name: "tags" });
  const followers = useWatch({ control, name: "followers" });
  const group = useWatch({ control, name: "group" });
  const recurrence = useWatch({ control, name: "recurrence" });
  const mediaIds = useWatch({ control, name: "mediaIds" });
  const projectId = useWatch({ control, name: "projectId" });
  const { data: selectedProject } = useProjectDetails(projectId ?? "");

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

  // Detect if equipment has location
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
      urgent: formState.urgent,
      isPrivate,
      dueDate,
      equipment:
        equipmentOverride !== undefined ? equipmentOverride : equipment,
      inventory,
      checklistItems,
      tags,
      followers,
      group,
      projectId,
      recurrence,
      mediaIds,
      location: locationData,
    }),
    additionalValidation: validateForm,
    onSuccess: () => actions.reset(),
  });

  return (
    <form onSubmit={(e) => e.preventDefault()} className="space-y-6">
      <div className="bg-surface rounded-lg border p-6 space-y-6">
        {/* Title */}
        <div className="space-y-2">
          <Label htmlFor="title">
            Title <span className="text-destructive">*</span>
          </Label>
          <Input
            id="title"
            placeholder="Enter pin title..."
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

        {/* Attachments */}
        <AttachmentsSection
          media={media}
          onUploadComplete={(newMedia) => {
            const updatedMedia = [...media, ...newMedia];
            setMedia(updatedMedia);
            const newMediaIds = updatedMedia.map((m) => m.id!).filter(Boolean);
            setValue("mediaIds", newMediaIds);
            newMedia.forEach((m) => {
              if (m.id && !mediaIds.includes(m.id)) {
                actions.addMediaId(m.id);
              }
            });
          }}
          onRemove={(removedMedia) => {
            const updatedMedia = media.filter((m) => m.id !== removedMedia.id);
            setMedia(updatedMedia);
            const newMediaIds = updatedMedia.map((m) => m.id!).filter(Boolean);
            setValue("mediaIds", newMediaIds);
          }}
          showDragDrop={true}
          skipConfirmation={true}
          label="Media"
        />
      </div>

      {/* Additional Details */}
      <div className="bg-surface rounded-lg border p-6 space-y-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Additional Details
        </p>

        {/* Due Date */}
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="toggle-dueDate"
              checked={toggles.dueDate}
              onCheckedChange={(checked) => {
                setToggle("dueDate", !!checked);
                if (!checked) {
                  actions.setDueDate(null);
                  setValue("dueDate", null);
                }
              }}
            />
            <Label
              htmlFor="toggle-dueDate"
              className="font-normal cursor-pointer"
            >
              Add due date
            </Label>
          </div>
          {toggles.dueDate && (
            <div id="dueDate" className="pl-6">
              <DatePicker
                value={dueDate}
                onChange={(date) => {
                  actions.setDueDate(date);
                  setValue("dueDate", date, { shouldValidate: true });
                }}
                error={!!errors.dueDate}
              />
              {errors.dueDate && (
                <p className="text-sm text-destructive mt-1">
                  {errors.dueDate.message}
                </p>
              )}
            </div>
          )}
        </div>

        <Separator />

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

        {/* Inventory */}
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="toggle-inventory"
              checked={toggles.inventory}
              onCheckedChange={(checked) => {
                setToggle("inventory", !!checked);
                if (!checked) {
                  actions.setInventory(null);
                  setValue("inventory", null);
                }
              }}
            />
            <Label
              htmlFor="toggle-inventory"
              className="font-normal cursor-pointer"
            >
              Link inventory
            </Label>
          </div>
          {toggles.inventory && (
            <div className="pl-6">
              <InventorySelector
                value={inventory}
                onChange={(val) => {
                  actions.setInventory(val);
                  setValue("inventory", val);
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

        {/* Project */}
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="toggle-project"
              checked={!!projectId}
              onCheckedChange={(checked) => {
                if (!checked) {
                  actions.setProjectId(null);
                  setValue("projectId", null);
                } else {
                  setProjectDialogOpen(true);
                }
              }}
            />
            <Label
              htmlFor="toggle-project"
              className="font-normal cursor-pointer"
            >
              Add to project
            </Label>
          </div>
          {projectId ? (
            <div className="pl-6">
              <button
                type="button"
                className="w-full rounded-lg border px-4 py-3 text-left hover:bg-muted/40"
                onClick={() => setProjectDialogOpen(true)}
              >
                <div className="font-medium">
                  {selectedProject?.title || "Select a project"}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  {selectedProject?.description ||
                    "Keep this pin grouped with related project work."}
                </div>
              </button>
            </div>
          ) : null}
        </div>

        <Separator />

        {/* Private Setting */}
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
            <p className="text-xs text-muted-foreground pl-6">
              Private pins are only visible to you and will be automatically
              assigned to you
            </p>
          )}
        </div>
      </div>

      <FormActionBar
        hasEquipmentLocation={hasEquipmentLocation}
        equipment={equipment}
        isPending={isPending}
        submitLabel="Create Pin"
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
        onSelect={async (selectedEquipment, conditionUpdate) => {
          if (pendingEquipmentLink) {
            if (conditionUpdate) {
              try {
                await api.patch(
                  `/equipment/${selectedEquipment.id}/condition`,
                  {
                    condition: conditionUpdate.condition,
                  },
                );
              } catch {
                showAlert(
                  "Failed to update equipment condition",
                  "destructive",
                );
              }
            }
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
      />

      {projectDialogOpen ? (
        <ProjectSelectorDialog
          open={projectDialogOpen}
          onOpenChange={setProjectDialogOpen}
          initialProjectId={projectId}
          confirmLabel="Apply"
          onConfirm={async (nextProjectId) => {
            actions.setProjectId(nextProjectId);
            setValue("projectId", nextProjectId);
            setProjectDialogOpen(false);
          }}
        />
      ) : null}
    </form>
  );
}
