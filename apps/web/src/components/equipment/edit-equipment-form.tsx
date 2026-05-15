"use client";

import { DatePicker } from "@/components/pins/create/date-picker";
import { DepartmentChips } from "@/components/shared/avatars/department-chips";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { useAlert } from "@/hooks/use-alert";
import Colors from "@/lib/colors";
import {
  useCreateEquipmentActions,
  useCreateEquipmentStore,
} from "@/lib/stores/create-equipment-store";
import type {
  Department,
  Equipment,
  EquipmentType,
  Manufacturer,
} from "@pin/contracts/entities";
import type { UpdateEquipmentRequest } from "@pin/contracts/equipment";
import { Building2, ChevronRight, Wrench } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { DepartmentSelectorDialog } from "./department-selector-dialog";
import { EquipmentTypeSelectorDialog } from "./equipment-type-selector-dialog";
import { useEquipmentDetails } from "./hooks/use-equipment-details";
import { ManufacturerSelectorDialog } from "./manufacturer-selector-dialog";

interface EditEquipmentFormProps {
  equipment: Equipment;
}

export function EditEquipmentForm({ equipment }: EditEquipmentFormProps) {
  const router = useRouter();
  const { updateEquipment, isUpdatingEquipment } = useEquipmentDetails(
    equipment.id,
  );
  const { showAlert } = useAlert();

  const [typeDialogOpen, setTypeDialogOpen] = useState(false);
  const [manufacturerDialogOpen, setManufacturerDialogOpen] = useState(false);
  const [departmentDialogOpen, setDepartmentDialogOpen] = useState(false);

  const state = useCreateEquipmentStore();
  const actions = useCreateEquipmentActions();

  const originalDeptIds = (equipment.departments ?? [])
    .map((d) => d.id)
    .sort()
    .join(",");
  const currentDeptIds = state.selectedDepartments
    .map((d) => d.id)
    .sort()
    .join(",");

  const hasChanges =
    state.name !== (equipment.name || "") ||
    (state.serialNumber || "") !== (equipment.serialNumber || "") ||
    (state.modelName || "") !== (equipment.modelName || "") ||
    (state.capitalCost || "") !==
      (equipment.capitalCost != null ? String(equipment.capitalCost) : "") ||
    (state.selectedEquipmentType?.id || equipment.equipmentTypeId) !==
      equipment.equipmentTypeId ||
    (state.selectedManufacturer?.id || equipment.manufacturerId || "") !==
      (equipment.manufacturerId || "") ||
    currentDeptIds !== originalDeptIds ||
    (state.installDate ? state.installDate.toISOString() : null) !==
      (equipment.installDate || null) ||
    (state.endOfLifeDate ? state.endOfLifeDate.toISOString() : null) !==
      (equipment.endOfLifeDate || null);

  // Populate form with equipment data on mount
  useEffect(() => {
    if (equipment) {
      const {
        reset,
        setName,
        setSerialNumber,
        setModelName,
        setCapitalCost,
        setSelectedEquipmentType,
        setSelectedManufacturer,
        setSelectedDepartments,
        setInstallDate,
        setEndOfLifeDate,
      } = actions;

      // Reset first
      reset();

      // Then populate
      setName(equipment.name || "");
      setSerialNumber(equipment.serialNumber || "");
      setModelName(equipment.modelName || "");
      setCapitalCost(
        equipment.capitalCost != null ? String(equipment.capitalCost) : "",
      );
      setSelectedEquipmentType(equipment.equipmentType || null);
      setSelectedManufacturer(equipment.manufacturer || null);
      setSelectedDepartments(equipment.departments ?? []);
      setInstallDate(
        equipment.installDate ? new Date(equipment.installDate) : null,
      );
      setEndOfLifeDate(
        equipment.endOfLifeDate ? new Date(equipment.endOfLifeDate) : null,
      );
    }

    return () => {
      actions.reset();
    };
  }, [equipment.id, actions, equipment]);

  const handleTypeSelect = (type: EquipmentType) => {
    actions.setSelectedEquipmentType(type);
  };

  const handleManufacturerSelect = (manufacturer: Manufacturer | null) => {
    actions.setSelectedManufacturer(manufacturer);
  };

  const handleDepartmentSelect = (selected: Department[]) => {
    actions.setSelectedDepartments(selected);
  };

  const validateForm = () => {
    const validationErrors: string[] = [];

    // Validate name
    if (!state.name?.trim()) {
      validationErrors.push("Equipment name is required");
    }

    // Validate equipment type
    if (!state.selectedEquipmentType) {
      validationErrors.push("Please select an equipment type");
    }

    // Validate end of life date is after install date
    if (state.installDate && state.endOfLifeDate) {
      if (state.endOfLifeDate <= state.installDate) {
        validationErrors.push("End of life date must be after install date");
      }
    }

    return validationErrors;
  };

  const handleSave = async () => {
    const validationErrors = validateForm();
    if (validationErrors.length > 0) {
      showAlert(validationErrors[0], "destructive");
      return;
    }

    try {
      const request: UpdateEquipmentRequest = {
        name: state.name,
        equipmentTypeId: state.selectedEquipmentType?.id || "",
        serialNumber: state.serialNumber || undefined,
        modelName: state.modelName || undefined,
        manufacturerId: state.selectedManufacturer?.id || undefined,
        departmentIds: state.selectedDepartments.map((d) => d.id),
        installDate: state.installDate?.toISOString(),
        endOfLifeDate: state.endOfLifeDate?.toISOString(),
        capitalCost: state.capitalCost ? parseFloat(state.capitalCost) : null,
      };

      await updateEquipment(request);

      showAlert("Equipment updated successfully", "default");
      actions.reset();
      router.replace(`/equipment/${equipment.id}`);
    } catch (error) {
      showAlert(
        error instanceof Error ? error.message : "Failed to update equipment",
        "destructive",
      );
    }
  };

  const handleCancel = () => {
    if (
      confirm(
        "Are you sure you want to cancel? Any unsaved changes will be lost.",
      )
    ) {
      actions.reset();
      router.replace(`/equipment/${equipment.id}`);
    }
  };

  return (
    <>
      <form className="space-y-6">
        <div className="bg-surface rounded-lg border p-6 space-y-6">
          {/* Basic Information */}
          <div className="space-y-4">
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

          {/* Assignment */}
          <div className="space-y-4">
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

          {/* Details */}
          <div className="space-y-4">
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
        </div>

        <div className="flex justify-end gap-3 pt-3">
          <Button
            type="button"
            variant="outline"
            onClick={handleCancel}
            disabled={isUpdatingEquipment}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleSave}
            disabled={isUpdatingEquipment || !hasChanges}
          >
            {isUpdatingEquipment ? (
              <span className="inline-flex items-center gap-2">
                <Spinner className="h-4 w-4" />
                <span>Updating</span>
              </span>
            ) : (
              "Update Equipment"
            )}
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
    </>
  );
}
