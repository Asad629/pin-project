"use client";

import { DepartmentSelectorDialog } from "@/components/equipment/department-selector-dialog";
import { AttachmentsSection } from "@/components/shared/attachments";
import { DepartmentIcon } from "@/components/shared/avatars/department-icon";
import { LocationPickerDialog } from "@/components/shared/dialogs/location-picker-dialog";
import { useDepartments } from "@/components/teams/hooks/use-departments";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useAlert } from "@/hooks/use-alert";
import {
  useCreateInventoryActions,
  useCreateInventoryStore,
} from "@/lib/stores/create-inventory-store";
import type {
  Department,
  InventoryCategory,
  Media,
  Supplier,
} from "@pin/contracts/entities";
import type { CreateInventoryRequest } from "@pin/contracts/inventory";
import { ChevronRight, MapPin, Package } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CategorySelectorDialog } from "./category-selector-dialog";
import {
  useCreateInventory,
  useInventoryCategories,
} from "./hooks/use-inventory";
import { SupplierSelectorDialog } from "./supplier-selector-dialog";

interface CreateInventoryFormProps {
  prefillData?: {
    categoryId?: string;
    departmentId?: string;
    coordinates?: string;
    levelId?: string;
  };
}

export function CreateInventoryForm({ prefillData }: CreateInventoryFormProps) {
  const router = useRouter();
  const createMutation = useCreateInventory();
  const { showAlert } = useAlert();

  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [supplierDialogOpen, setSupplierDialogOpen] = useState(false);
  const [departmentDialogOpen, setDepartmentDialogOpen] = useState(false);
  const [locationDialogOpen, setLocationDialogOpen] = useState(false);
  const [isMediaUploading, setIsMediaUploading] = useState(false);

  const { data: categories = [] } = useInventoryCategories();
  const { data: departments = [] } = useDepartments();

  const state = useCreateInventoryStore();
  const actions = useCreateInventoryActions();

  useEffect(() => {
    if (
      prefillData?.categoryId &&
      categories.length > 0 &&
      !state.selectedCategory
    ) {
      const cat = categories.find((c) => c.id === prefillData.categoryId);
      if (cat) actions.setSelectedCategory(cat);
    }
  }, [prefillData?.categoryId, categories, state.selectedCategory, actions]);

  useEffect(() => {
    if (
      prefillData?.departmentId &&
      departments.length > 0 &&
      !state.selectedDepartment
    ) {
      const dept = departments.find((d) => d.id === prefillData.departmentId);
      if (dept) actions.setSelectedDepartment(dept);
    }
  }, [
    prefillData?.departmentId,
    departments,
    state.selectedDepartment,
    actions,
  ]);

  useEffect(() => {
    if (prefillData?.coordinates && prefillData?.levelId && !state.location) {
      actions.setLocation({
        coordinates: prefillData.coordinates,
        levelId: prefillData.levelId,
      });
    }
  }, [prefillData?.coordinates, prefillData?.levelId, state.location, actions]);

  const handleCategorySelect = (category: InventoryCategory | null) => {
    actions.setSelectedCategory(category);
  };

  const handleSupplierSelect = (supplier: Supplier | null) => {
    actions.setSelectedSupplier(supplier);
  };

  const handleDepartmentSelect = (department: Department | null) => {
    actions.setSelectedDepartment(department);
  };

  const handleLocationSubmit = async (location: {
    coordinates: string;
    levelId: string;
    mappedinLocationId: string | null;
  }) => {
    const payload: CreateInventoryRequest = {
      name: state.name,
      coordinates: location.coordinates,
      levelId: location.levelId,
      internalId: state.internalId || undefined,
      physicalLocation: state.physicalLocation?.trim() || "",
      quantityOnHand: state.quantityOnHand
        ? parseInt(state.quantityOnHand)
        : undefined,
      minThreshold: state.minThreshold
        ? parseInt(state.minThreshold)
        : undefined,
      maxQuantityOnHand: state.maxQuantityOnHand
        ? parseInt(state.maxQuantityOnHand)
        : undefined,
      unit: state.unit || undefined,
      costPerUnit: state.costPerUnit
        ? parseFloat(state.costPerUnit)
        : undefined,
      categoryId: state.selectedCategory!.id,
      supplierId: state.selectedSupplier?.id || undefined,
      departmentId: state.selectedDepartment!.id,
      mediaIds: state.media.map((m) => m.id!).filter(Boolean),
      mappedinLocationId: location.mappedinLocationId || undefined,
    };

    try {
      await createMutation.mutateAsync(payload);
      actions.reset();
      setLocationDialogOpen(false);
    } catch {
      // Keep dialog open on error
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

    if (!state.name?.trim()) {
      validationErrors.push("Inventory name is required");
      if (!firstErrorField) firstErrorField = "name";
    }

    if (!state.selectedDepartment) {
      validationErrors.push("Department is required");
    }

    if (!state.selectedCategory) {
      validationErrors.push("Category is required");
    }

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
      state.internalId ||
      state.physicalLocation ||
      state.quantityOnHand ||
      state.selectedCategory ||
      state.selectedSupplier ||
      state.selectedDepartment ||
      state.media.length > 0;

    if (hasChanges) {
      if (
        confirm("You have unsaved changes. Are you sure you want to cancel?")
      ) {
        actions.reset();
        router.push("/inventory");
      }
    } else {
      router.push("/inventory");
    }
  };

  const isSubmitDisabled = isMediaUploading || createMutation.isPending;

  return (
    <>
      <form className="space-y-6">
        <div className="bg-surface rounded-lg border p-6 space-y-6">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Information</h3>

            <div className="space-y-2">
              <Label htmlFor="name">
                Name <span className="text-red-500">*</span>
              </Label>
              <Input
                id="name"
                value={state.name}
                onChange={(e) => actions.setName(e.target.value)}
                placeholder="Enter inventory name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="internalId">Internal ID</Label>
              <Input
                id="internalId"
                value={state.internalId}
                onChange={(e) => actions.setInternalId(e.target.value)}
                placeholder="Enter internal ID (optional)"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="physicalLocation">Physical Location</Label>
              <Input
                id="physicalLocation"
                value={state.physicalLocation}
                onChange={(e) => actions.setPhysicalLocation(e.target.value)}
                placeholder="e.g., A-8, Shelf B-12 (optional)"
              />
            </div>

            <div className="space-y-2">
              <Label>
                Category <span className="text-red-500">*</span>
              </Label>
              <button
                type="button"
                onClick={() => setCategoryDialogOpen(true)}
                className="w-full flex items-center justify-between p-3 border border-input rounded-md dark:bg-input/30 hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  {state.selectedCategory ? (
                    <>
                      <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 bg-green-600">
                        <Package className="w-4 h-4 text-white" />
                      </div>
                      <p className="text-sm font-medium">
                        {state.selectedCategory.name}
                      </p>
                    </>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      Select category
                    </p>
                  )}
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </button>
            </div>

            <div className="space-y-2">
              <Label>
                Department <span className="text-red-500">*</span>
              </Label>
              <button
                type="button"
                onClick={() => setDepartmentDialogOpen(true)}
                className="w-full flex items-center justify-between p-3 border border-input rounded-md dark:bg-input/30 hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  {state.selectedDepartment ? (
                    <>
                      <DepartmentIcon
                        department={state.selectedDepartment}
                        containerSize={32}
                        size={16}
                      />
                      <p className="text-sm font-medium">
                        {state.selectedDepartment.name}
                      </p>
                    </>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      Select department
                    </p>
                  )}
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </button>
            </div>

            <div className="space-y-2">
              <Label>Supplier</Label>
              <button
                type="button"
                onClick={() => setSupplierDialogOpen(true)}
                className="w-full flex items-center justify-between p-3 border border-input rounded-md dark:bg-input/30 hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  {state.selectedSupplier ? (
                    <p className="text-sm font-medium">
                      {state.selectedSupplier.name}
                    </p>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      Select supplier (optional)
                    </p>
                  )}
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </button>
            </div>
          </div>

          <Separator />

          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Quantity</h3>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="quantityOnHand">Quantity on Hand</Label>
                <Input
                  id="quantityOnHand"
                  type="number"
                  min="0"
                  value={state.quantityOnHand}
                  onChange={(e) => actions.setQuantityOnHand(e.target.value)}
                  placeholder="0"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="unit">Unit</Label>
                <Input
                  id="unit"
                  value={state.unit}
                  onChange={(e) => actions.setUnit(e.target.value)}
                  placeholder="e.g., pcs, lbs, gal"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="minThreshold">Min Threshold</Label>
                <Input
                  id="minThreshold"
                  type="number"
                  min="0"
                  value={state.minThreshold}
                  onChange={(e) => actions.setMinThreshold(e.target.value)}
                  placeholder="0"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="maxQuantityOnHand">Max Quantity</Label>
                <Input
                  id="maxQuantityOnHand"
                  type="number"
                  min="0"
                  value={state.maxQuantityOnHand}
                  onChange={(e) => actions.setMaxQuantityOnHand(e.target.value)}
                  placeholder="0"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="costPerUnit">Cost per Unit</Label>
              <Input
                id="costPerUnit"
                type="number"
                min="0"
                step="0.01"
                value={state.costPerUnit}
                onChange={(e) => actions.setCostPerUnit(e.target.value)}
                placeholder="0.00"
              />
            </div>
          </div>

          <Separator />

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

      <CategorySelectorDialog
        open={categoryDialogOpen}
        onOpenChange={setCategoryDialogOpen}
        onSelect={handleCategorySelect}
        currentCategoryId={state.selectedCategory?.id}
      />

      <SupplierSelectorDialog
        open={supplierDialogOpen}
        onOpenChange={setSupplierDialogOpen}
        onSelect={handleSupplierSelect}
        currentSupplierId={state.selectedSupplier?.id}
      />

      <DepartmentSelectorDialog
        open={departmentDialogOpen}
        onOpenChange={setDepartmentDialogOpen}
        onSelect={handleDepartmentSelect}
        currentDepartmentId={state.selectedDepartment?.id}
      />

      <LocationPickerDialog
        open={locationDialogOpen}
        onOpenChange={setLocationDialogOpen}
        onSubmit={handleLocationSubmit}
        marker={{ type: "inventory" }}
        isSubmitting={createMutation.isPending}
        submitButtonText="Create Inventory"
      />
    </>
  );
}
