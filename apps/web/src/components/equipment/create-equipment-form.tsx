"use client";

import { DatePicker } from "@/components/pins/create/date-picker";
import { AttachmentsSection } from "@/components/shared/attachments";
import { DepartmentChips } from "@/components/shared/avatars/department-chips";
import { LocationPickerDialog } from "@/components/shared/dialogs/location-picker-dialog";
import { useDepartments } from "@/components/teams/hooks/use-departments";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useAlert } from "@/hooks/use-alert";
import Colors from "@/lib/colors";
import {
  useCreateEquipmentActions,
  useCreateEquipmentStore,
} from "@/lib/stores/create-equipment-store";
import type {
  Department,
  EquipmentType,
  Manufacturer,
  Media,
} from "@pin/contracts/entities";
import type { CreateEquipmentRequest } from "@pin/contracts/equipment";
import { Building2, ChevronRight, MapPin, Wrench } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ConditionSelector } from "./condition-selector";
import { DepartmentSelectorDialog } from "./department-selector-dialog";
import { EquipmentTypeSelectorDialog } from "./equipment-type-selector-dialog";
import { useCreateEquipment, useEquipmentTypes } from "./hooks/use-equipment";
import { ManufacturerSelectorDialog } from "./manufacturer-selector-dialog";

interface CreateEquipmentFormProps {
  prefillData?: {
    equipmentTypeId?: string;
    departmentId?: string;
    coordinates?: string;
    levelId?: string;
  };
}

export function CreateEquipmentForm({ prefillData }: CreateEquipmentFormProps) {
  const router = useRouter();
  const createMutation = useCreateEquipment();
  const { showAlert } = useAlert();

  const [typeDialogOpen, setTypeDialogOpen] = useState(false);
  const [manufacturerDialogOpen, setManufacturerDialogOpen] = useState(false);
  const [departmentDialogOpen, setDepartmentDialogOpen] = useState(false);
  const [locationDialogOpen, setLocationDialogOpen] = useState(false);
  const [isMediaUploading, setIsMediaUploading] = useState(false);

  const { data: types = [] } = useEquipmentTypes();
  const { data: departments = [] } = useDepartments();

  // Zustand store
  const state = useCreateEquipmentStore();
  const actions = useCreateEquipmentActions();

  // Prefill equipment type
  useEffect(() => {
    if (
      prefillData?.equipmentTypeId &&
      types.length > 0 &&
      !state.selectedEquipmentType
    ) {
      const type = types.find((t) => t.id === prefillData.equipmentTypeId);
      if (type) {
        actions.setSelectedEquipmentType(type);
      }
    }
  }, [
    prefillData?.equipmentTypeId,
    types,
    state.selectedEquipmentType,
    actions,
  ]);

  // Prefill department (single-id prefill is preserved for backwards-compat
  // with linkable URLs; the user can add more in the picker).
  useEffect(() => {
    if (
      prefillData?.departmentId &&
      departments.length > 0 &&
      state.selectedDepartments.length === 0
    ) {
      const dept = departments.find((d) => d.id === prefillData.departmentId);
      if (dept) {
        actions.setSelectedDepartments([dept]);
      }
    }
  }, [
    prefillData?.departmentId,
    departments,
    state.selectedDepartments.length,
    actions,
  ]);

  // Prefill location
  useEffect(() => {
    if (prefillData?.coordinates && prefillData?.levelId && !state.location) {
      actions.setLocation({
        coordinates: prefillData.coordinates,
        levelId: prefillData.levelId,
      });
    }
  }, [prefillData?.coordinates, prefillData?.levelId, state.location, actions]);

  const handleTypeSelect = (type: EquipmentType) => {
    actions.setSelectedEquipmentType(type);
  };

  const handleManufacturerSelect = (manufacturer: Manufacturer | null) => {
    actions.setSelectedManufacturer(manufacturer);
  };

  const handleDepartmentSelect = (selected: Department[]) => {
    actions.setSelectedDepartments(selected);
  };

  const handleLocationSubmit = async (location: {
    coordinates: string;
    levelId: string;
    mappedinLocationId: string | null;
  }) => {
    // Create equipment with location
    const payload: CreateEquipmentRequest = {
      name: state.name,
      equipmentTypeId: state.selectedEquipmentType!.id,
      coordinates: location.coordinates,
      levelId: location.levelId,
      serialNumber: state.serialNumber || undefined,
      modelName: state.modelName || undefined,
      manufacturerId: state.selectedManufacturer?.id || undefined,
      departmentIds: state.selectedDepartments.map((d) => d.id),
      installDate: state.installDate?.toISOString(),
      endOfLifeDate: state.endOfLifeDate?.toISOString(),
      condition: state.condition,
      capitalCost: state.capitalCost
        ? parseFloat(state.capitalCost)
        : undefined,
      mediaIds: state.media.map((m) => m.id!).filter(Boolean),
      mappedinLocationId: location.mappedinLocationId || undefined,
    };

    try {
      await createMutation.mutateAsync(payload);
      actions.reset();
      setLocationDialogOpen(false);
    } catch {
      // Keep dialog open on error - mutation hook already shows error alert
    }
  };

  const handleMediaUploadComplete = (newMedia: Media[]) => {
    actions.addMedia(newMedia);
  };

  const handleMediaRemove = (removedMedia: Media) => {
    actions.removeMedia(removedMedia);
  };

  const validateForm = () => {
    const validationErrors: string[] = [];
    let firstErrorField: string | null = null;

    // Validate name
    if (!state.name?.trim()) {
      const errorMsg = "Equipment name is required";
      validationErrors.push(errorMsg);
      if (!firstErrorField) firstErrorField = "name";
    }

    // Validate equipment type
    if (!state.selectedEquipmentType) {
      const errorMsg = "Please select an equipment type";
      validationErrors.push(errorMsg);
      if (!firstErrorField) firstErrorField = "equipmentType";
    }

    // Validate end of life date is after install date
    if (state.installDate && state.endOfLifeDate) {
      if (state.endOfLifeDate <= state.installDate) {
        const errorMsg = "End of life date must be after install date";
        validationErrors.push(errorMsg);
        if (!firstErrorField) firstErrorField = "endOfLifeDate";
      }
    }

    // Scroll to first error field
    if (firstErrorField) {
      const element = document.getElementById(firstErrorField);
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "center" });
        element.focus();
      }
    }

    return validationErrors;
  };

  const handleOpenLocationPicker = () => {
    if (isMediaUploading) {
      showAlert("Please wait for media upload to complete", "destructive");
      return;
    }

    const validationErrors = validateForm();
    if (validationErrors.length > 0) {
      showAlert(validationErrors[0], "destructive");
      return;
    }

    setLocationDialogOpen(true);
  };

  const handleCancel = () => {
    const hasChanges =
      state.name ||
      state.serialNumber ||
      state.modelName ||
      state.capitalCost ||
      state.selectedEquipmentType ||
      state.selectedManufacturer ||
      state.selectedDepartments.length > 0 ||
      state.installDate ||
      state.endOfLifeDate ||
      state.media.length > 0;

    if (hasChanges) {
      if (
        confirm("You have unsaved changes. Are you sure you want to cancel?")
      ) {
        actions.reset();
        router.push("/equipment?tab=equipment");
      }
    } else {
      router.push("/equipment?tab=equipment");
    }
  };

  const isSubmitDisabled = isMediaUploading || createMutation.isPending;

  return (
    <>
      <form className="space-y-6">
        <div className="bg-surface rounded-lg border p-6 space-y-6">
          {/* Basic Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Basic Information</h3>

            <div className="space-y-2">
              <Label htmlFor="name">
                Name <span className="text-red-500">*</span>
              </Label>
              <Input
                id="name"
                value={state.name}
                onChange={(e) => actions.setName(e.target.value)}
                placeholder="Enter equipment name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="equipmentType">
                Equipment Type <span className="text-red-500">*</span>
              </Label>
              <button
                id="equipmentType"
                type="button"
                onClick={() => setTypeDialogOpen(true)}
                className="w-full flex items-center justify-between p-3 border border-input rounded-md dark:bg-input/30 hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  {state.selectedEquipmentType ? (
                    <>
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor:
                            state.selectedEquipmentType.color ||
                            Colors.orange.medium,
                        }}
                      >
                        {state.selectedEquipmentType.icon ? (
                          <Image
                            src={state.selectedEquipmentType.icon}
                            alt={state.selectedEquipmentType.name}
                            width={16}
                            height={16}
                            className="object-contain"
                            unoptimized
                          />
                        ) : (
                          <Wrench className="w-4 h-4 text-white" />
                        )}
                      </div>
                      <p className="text-sm font-medium">
                        {state.selectedEquipmentType.name}
                      </p>
                    </>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      Select equipment type
                    </p>
                  )}
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </button>
            </div>

            <div className="space-y-2">
              <Label htmlFor="serialNumber">Serial Number</Label>
              <Input
                id="serialNumber"
                value={state.serialNumber}
                onChange={(e) => actions.setSerialNumber(e.target.value)}
                placeholder="Enter serial number (optional)"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="modelName">Model</Label>
              <Input
                id="modelName"
                value={state.modelName}
                onChange={(e) => actions.setModelName(e.target.value)}
                placeholder="Enter model (optional)"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="capitalCost">Capital Cost</Label>
              <Input
                id="capitalCost"
                type="number"
                min="0"
                step="0.01"
                value={state.capitalCost}
                onChange={(e) => actions.setCapitalCost(e.target.value)}
                placeholder="Enter estimated replacement cost (optional)"
              />
            </div>

            <div className="space-y-2">
              <Label>Manufacturer</Label>
              <button
                type="button"
                onClick={() => setManufacturerDialogOpen(true)}
                className="w-full flex items-center justify-between p-3 border border-input rounded-md dark:bg-input/30 hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  {state.selectedManufacturer ? (
                    <>
                      {state.selectedManufacturer.logo ? (
                        <Image
                          src={state.selectedManufacturer.logo}
                          alt={state.selectedManufacturer.name}
                          width={32}
                          height={32}
                          className="w-8 h-8 rounded object-contain bg-surface border"
                          unoptimized
                        />
                      ) : (
                        <div className="w-8 h-8 rounded bg-muted flex items-center justify-center">
                          <Building2 className="w-4 h-4 text-muted-foreground/70" />
                        </div>
                      )}
                      <p className="text-sm font-medium">
                        {state.selectedManufacturer.name}
                      </p>
                    </>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      Select manufacturer (optional)
                    </p>
                  )}
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </button>
            </div>
          </div>

          <Separator />

          {/* Assignment */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Assignment</h3>

            <div className="space-y-2">
              <Label>Departments</Label>
              <button
                type="button"
                onClick={() => setDepartmentDialogOpen(true)}
                className="w-full flex items-center justify-between p-3 border border-input rounded-md dark:bg-input/30 hover:bg-muted/50 transition-colors"
              >
                <div className="flex-1 min-w-0">
                  {state.selectedDepartments.length > 0 ? (
                    <DepartmentChips
                      departments={state.selectedDepartments}
                      size="md"
                    />
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      Select departments (optional)
                    </p>
                  )}
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0 ml-2" />
              </button>
            </div>
          </div>

          <Separator />

          {/* Details */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Details</h3>

            <div className="space-y-2">
              <Label>Condition</Label>
              <ConditionSelector
                value={state.condition}
                onChange={(value) => actions.setCondition(value)}
              />
            </div>

            <div className="space-y-2">
              <Label>Install Date</Label>
              <DatePicker
                value={state.installDate}
                onChange={(date) => actions.setInstallDate(date)}
                placeholder="Select install date"
                hideTime
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="endOfLifeDate">End of Life Date</Label>
              <div id="endOfLifeDate">
                <DatePicker
                  value={state.endOfLifeDate}
                  onChange={(date) => actions.setEndOfLifeDate(date)}
                  placeholder="Select end of life date"
                  hideTime
                />
              </div>
            </div>
          </div>

          <Separator />

          {/* Media */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Media</h3>
            <AttachmentsSection
              media={state.media}
              showDragDrop={true}
              skipConfirmation={true}
              onUploadComplete={handleMediaUploadComplete}
              onRemove={handleMediaRemove}
              onUploadingChange={setIsMediaUploading}
              label="Media"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-3">
          <Button
            type="button"
            variant="outline"
            onClick={handleCancel}
            disabled={createMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleOpenLocationPicker}
            disabled={isSubmitDisabled}
          >
            <MapPin className="mr-2 h-4 w-4" />
            Select Location
          </Button>
        </div>
      </form>

      {/* Dialogs */}
      <EquipmentTypeSelectorDialog
        open={typeDialogOpen}
        onOpenChange={setTypeDialogOpen}
        onSelect={handleTypeSelect}
        currentTypeId={state.selectedEquipmentType?.id}
      />

      <ManufacturerSelectorDialog
        open={manufacturerDialogOpen}
        onOpenChange={setManufacturerDialogOpen}
        onSelect={handleManufacturerSelect}
        currentManufacturerId={state.selectedManufacturer?.id}
      />

      <DepartmentSelectorDialog
        multiple
        open={departmentDialogOpen}
        onOpenChange={setDepartmentDialogOpen}
        onSelect={handleDepartmentSelect}
        selectedIds={state.selectedDepartments.map((d) => d.id)}
      />

      <LocationPickerDialog
        open={locationDialogOpen}
        onOpenChange={setLocationDialogOpen}
        onSubmit={handleLocationSubmit}
        marker={{
          type: "equipment",
          equipmentType: state.selectedEquipmentType,
        }}
        isSubmitting={createMutation.isPending}
        submitButtonText="Create Equipment"
      />
    </>
  );
}
