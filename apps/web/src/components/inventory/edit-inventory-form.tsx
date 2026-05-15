"use client";

import { DepartmentSelectorDialog } from "@/components/equipment/department-selector-dialog";
import { DepartmentIcon } from "@/components/shared/avatars/department-icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { useAlert } from "@/hooks/use-alert";
import {
  useCreateInventoryActions,
  useCreateInventoryStore,
} from "@/lib/stores/create-inventory-store";
import type {
  Department,
  Inventory,
  InventoryCategory,
  Supplier,
} from "@pin/contracts/entities";
import type { UpdateInventoryRequest } from "@pin/contracts/inventory";
import { ChevronRight, Package } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CategorySelectorDialog } from "./category-selector-dialog";
import { useInventoryDetails } from "./hooks/use-inventory-details";
import { SupplierSelectorDialog } from "./supplier-selector-dialog";

interface EditInventoryFormProps {
  inventory: Inventory;
}

export function EditInventoryForm({ inventory }: EditInventoryFormProps) {
  const router = useRouter();
  const { updateInventory, isUpdatingInventory } = useInventoryDetails(
    inventory.id,
  );
  const { showAlert } = useAlert();

  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [supplierDialogOpen, setSupplierDialogOpen] = useState(false);
  const [departmentDialogOpen, setDepartmentDialogOpen] = useState(false);

  const state = useCreateInventoryStore();
  const actions = useCreateInventoryActions();

  const hasChanges =
    state.name !== (inventory.name || "") ||
    (state.internalId || "") !== (inventory.internalId || "") ||
    (state.physicalLocation || "") !== (inventory.physicalLocation || "") ||
    (state.quantityOnHand || "") !==
      (inventory.quantityOnHand != null
        ? String(inventory.quantityOnHand)
        : "") ||
    (state.minThreshold || "") !==
      (inventory.minThreshold != null ? String(inventory.minThreshold) : "") ||
    (state.maxQuantityOnHand || "") !==
      (inventory.maxQuantityOnHand != null
        ? String(inventory.maxQuantityOnHand)
        : "") ||
    (state.unit || "") !== (inventory.unit || "") ||
    (state.costPerUnit || "") !==
      (inventory.costPerUnit != null ? String(inventory.costPerUnit) : "") ||
    (state.selectedCategory?.id || inventory.category?.id || "") !==
      (inventory.category?.id || "") ||
    (state.selectedSupplier?.id || inventory.supplier?.id || "") !==
      (inventory.supplier?.id || "") ||
    (state.selectedDepartment?.id || inventory.departmentId || "") !==
      (inventory.departmentId || "");

  useEffect(() => {
    if (inventory) {
      actions.reset();
      actions.setName(inventory.name || "");
      actions.setInternalId(inventory.internalId || "");
      actions.setPhysicalLocation(inventory.physicalLocation || "");
      actions.setQuantityOnHand(
        inventory.quantityOnHand != null
          ? String(inventory.quantityOnHand)
          : "",
      );
      actions.setMinThreshold(
        inventory.minThreshold != null ? String(inventory.minThreshold) : "",
      );
      actions.setMaxQuantityOnHand(
        inventory.maxQuantityOnHand != null
          ? String(inventory.maxQuantityOnHand)
          : "",
      );
      actions.setUnit(inventory.unit || "");
      actions.setCostPerUnit(
        inventory.costPerUnit != null ? String(inventory.costPerUnit) : "",
      );
      actions.setSelectedCategory(inventory.category || null);
      actions.setSelectedSupplier(inventory.supplier || null);
      actions.setSelectedDepartment(inventory.department || null);
    }

    return () => {
      actions.reset();
    };
  }, [inventory.id, actions, inventory]);

  const handleCategorySelect = (category: InventoryCategory | null) => {
    actions.setSelectedCategory(category);
  };

  const handleSupplierSelect = (supplier: Supplier | null) => {
    actions.setSelectedSupplier(supplier);
  };

  const handleDepartmentSelect = (department: Department | null) => {
    actions.setSelectedDepartment(department);
  };

  const validateForm = () => {
    const validationErrors: string[] = [];

    if (!state.name?.trim()) {
      validationErrors.push("Inventory name is required");
    }

    if (!state.selectedDepartment) {
      validationErrors.push("Department is required");
    }

    if (!state.selectedCategory) {
      validationErrors.push("Category is required");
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
      const request: UpdateInventoryRequest = {
        name: state.name,
        internalId: state.internalId || undefined,
        physicalLocation: state.physicalLocation?.trim() || "",
        quantityOnHand: state.quantityOnHand
          ? parseInt(state.quantityOnHand)
          : 0,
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
        categoryId: state.selectedCategory?.id || undefined,
        supplierId: state.selectedSupplier?.id || undefined,
        departmentId: state.selectedDepartment?.id || undefined,
      };

      await updateInventory(request);

      showAlert("Inventory updated successfully", "default");
      actions.reset();
      router.replace(`/inventory/${inventory.id}`);
    } catch (error) {
      showAlert(
        error instanceof Error ? error.message : "Failed to update inventory",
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
      router.replace(`/inventory/${inventory.id}`);
    }
  };

  return (
    <>
      <form className="space-y-6">
        <div className="bg-surface rounded-lg border p-6 space-y-6">
          <div className="space-y-4">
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

          <div className="space-y-4">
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
        </div>

        <div className="flex justify-end gap-3 pt-3">
          <Button
            type="button"
            variant="outline"
            onClick={handleCancel}
            disabled={isUpdatingInventory}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleSave}
            disabled={isUpdatingInventory || !hasChanges}
          >
            {isUpdatingInventory ? (
              <span className="inline-flex items-center gap-2">
                <Spinner className="h-4 w-4" />
                <span>Updating</span>
              </span>
            ) : (
              "Update Inventory"
            )}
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
    </>
  );
}
