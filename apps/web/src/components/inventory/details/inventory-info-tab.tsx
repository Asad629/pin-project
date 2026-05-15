"use client";

import { AttachmentsSection } from "@/components/shared/attachments";
import { DepartmentIcon } from "@/components/shared/avatars/department-icon";
import { UserAvatar } from "@/components/shared/avatars/user-avatar";
import { SectionCard } from "@/components/shared/cards/section-card";
import { EquipmentSelectorDialog } from "@/components/shared/dialogs/equipment-selector-dialog";
import { LocationPickerDialog } from "@/components/shared/dialogs/location-picker-dialog";
import { InfoField } from "@/components/shared/info-field";
import { MapPreview } from "@/components/shared/map/map-preview";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useHasPermission } from "@/hooks/use-auth-access";
import {
  INVENTORY_STOCK_STATUS_COLORS,
  STOCK_STATUS_LABELS,
  getStockStatus,
} from "@/lib/constants/inventory";
import { getLevelName } from "@/lib/levels";
import { formatDate, getFullName } from "@/lib/utils";
import type { Equipment, Inventory, Media } from "@pin/contracts/entities";
import {
  ChevronRight,
  MapPin,
  Minus,
  Package,
  Plus,
  Wrench,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

interface InventoryInfoTabProps {
  inventory: Inventory;
  allMediaItems: Media[];
  onMediaClick: (index: number) => void;
  updateInventory: (updateObject: {
    coordinates?: string;
    levelId?: string;
    mappedinLocationId?: string | null;
    [key: string]: unknown;
  }) => Promise<unknown>;
  isUpdatingInventory: boolean;
  updateMedia: (params: {
    operation: "add" | "remove";
    mediaIds: string[];
  }) => Promise<unknown>;
  isUpdatingMedia: boolean;
}

export function InventoryInfoTab({
  inventory,
  allMediaItems,
  onMediaClick,
  updateInventory,
  isUpdatingInventory,
  updateMedia,
}: InventoryInfoTabProps) {
  const canWriteInventory = useHasPermission("inventory.write");
  const [attachmentsEditMode, setAttachmentsEditMode] = useState(false);
  const [locationDialogOpen, setLocationDialogOpen] = useState(false);
  const [equipmentDialogOpen, setEquipmentDialogOpen] = useState(false);
  const [qtyDialogOpen, setQtyDialogOpen] = useState(false);
  const [qtyDirection, setQtyDirection] = useState<1 | -1>(1);
  const [qtyValue, setQtyValue] = useState("");
  const [qtyNotes, setQtyNotes] = useState("");
  const [qtyWarning, setQtyWarning] = useState("");
  const [qtySubmitting, setQtySubmitting] = useState(false);
  const qtyInputRef = useRef<HTMLInputElement>(null);

  const openQtyDialog = (direction: 1 | -1) => {
    setQtyDirection(direction);
    setQtyValue("");
    setQtyNotes("");
    setQtyWarning("");
    setQtyDialogOpen(true);
  };

  useEffect(() => {
    if (qtyDialogOpen) {
      setTimeout(() => qtyInputRef.current?.focus(), 100);
    }
  }, [qtyDialogOpen]);

  const handleQtyChange = (val: string) => {
    const cleaned = val.replace(/[^0-9]/g, "");
    setQtyValue(cleaned);
    setQtyWarning("");
    const num = Number(cleaned);
    if (qtyDirection === -1 && num > (inventory.quantityOnHand ?? 0)) {
      setQtyWarning("Cannot use more than current quantity on hand");
    }
  };

  const handleQtySave = async () => {
    const num = Number(qtyValue);
    if (!num) return;
    setQtySubmitting(true);
    try {
      const newQty = (inventory.quantityOnHand ?? 0) + num * qtyDirection;
      const trimmedNotes = qtyNotes.trim();
      await updateInventory({
        quantityOnHand: newQty,
        ...(trimmedNotes ? { notes: trimmedNotes } : {}),
      });
      setQtyDialogOpen(false);
    } catch (error) {
      console.error("Failed to update quantity:", error);
    } finally {
      setQtySubmitting(false);
    }
  };

  const notSpecified = (
    <span className="text-sm text-muted-foreground/70">Not specified</span>
  );

  const stockStatus = getStockStatus(inventory);

  const handleUploadComplete = async (newMedia: Media[]) => {
    try {
      await updateMedia({
        operation: "add",
        mediaIds: newMedia.map((m) => m.id!).filter(Boolean),
      });
    } catch (error) {
      throw error;
    }
  };

  const handleRemoveMedia = async (mediaItem: Media) => {
    if (!mediaItem.id) return;

    try {
      await updateMedia({
        operation: "remove",
        mediaIds: [mediaItem.id],
      });
    } catch (error) {
      console.error("Failed to remove media:", error);
    }
  };

  const handleLocationUpdate = async (location: {
    coordinates: string;
    levelId: string;
    mappedinLocationId: string | null;
  }) => {
    try {
      await updateInventory({
        coordinates: location.coordinates,
        levelId: location.levelId,
        mappedinLocationId: location.mappedinLocationId,
      });
      setLocationDialogOpen(false);
    } catch (error) {
      console.error("Failed to update location:", error);
    }
  };

  const handleEquipmentSelect = async (equipment: Equipment | null) => {
    try {
      await updateInventory({ equipmentId: equipment?.id ?? null });
      setEquipmentDialogOpen(false);
    } catch (error) {
      console.error("Failed to update equipment:", error);
    }
  };

  const currencyFormatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  });

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <Badge
          variant="outline"
          className={`${INVENTORY_STOCK_STATUS_COLORS[stockStatus]} rounded-full px-3 py-2 text-xs font-medium`}
        >
          {STOCK_STATUS_LABELS[stockStatus]}
        </Badge>
      </div>

      <SectionCard>
        <div className="grid grid-cols-3 gap-2 mb-3">
          <div className="flex flex-col items-center justify-center rounded-lg border py-3 px-2">
            <span className="text-xl font-bold text-green-600">
              {inventory.quantityOnHand ?? 0}
            </span>
            <span className="text-[10px] uppercase text-muted-foreground tracking-wider">
              On Hand
            </span>
          </div>
          <div className="flex flex-col items-center justify-center rounded-lg border py-3 px-2">
            <span className="text-xl font-bold text-orange-500">
              {inventory.minThreshold ?? 0}
            </span>
            <span className="text-[10px] uppercase text-muted-foreground tracking-wider">
              Min
            </span>
          </div>
          <div className="flex flex-col items-center justify-center rounded-lg border py-3 px-2">
            <span className="text-xl font-bold text-foreground">
              {inventory.maxQuantityOnHand ?? 0}
            </span>
            <span className="text-[10px] uppercase text-muted-foreground tracking-wider">
              Max
            </span>
          </div>
        </div>
        {canWriteInventory && (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => openQtyDialog(-1)}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-red-50 py-2.5 text-sm font-medium text-red-600 hover:bg-red-100 transition-colors dark:bg-red-950/30 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-950/50"
            >
              <Minus className="h-4 w-4" />
              Use
            </button>
            <button
              type="button"
              onClick={() => openQtyDialog(1)}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-green-200 bg-green-50 py-2.5 text-sm font-medium text-green-600 hover:bg-green-100 transition-colors dark:bg-green-950/30 dark:border-green-800 dark:text-green-400 dark:hover:bg-green-950/50"
            >
              <Plus className="h-4 w-4" />
              Restock
            </button>
          </div>
        )}
        {(inventory.unit || inventory.costPerUnit != null) && (
          <div className="flex items-center gap-4 mt-3 pt-3 border-t text-xs text-muted-foreground">
            {inventory.unit && (
              <span>
                Unit: <span className="text-foreground">{inventory.unit}</span>
              </span>
            )}
            {inventory.costPerUnit != null && (
              <span>
                Cost/Unit:{" "}
                <span className="text-foreground">
                  {currencyFormatter.format(inventory.costPerUnit)}
                </span>
              </span>
            )}
          </div>
        )}
      </SectionCard>

      {(inventory.location || inventory.levelId) && (
        <SectionCard>
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-foreground">
              Location
            </span>
            {canWriteInventory && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setLocationDialogOpen(true)}
              >
                Edit
              </Button>
            )}
          </div>
          <div className="space-y-3">
            {inventory.location ? (
              <Link
                href={`/locations/${inventory.location.id}`}
                className="flex items-center gap-3 group"
              >
                <InfoField
                  icon={<MapPin className="w-5 h-5" />}
                  color="blue"
                  iconSize="md"
                >
                  <span className="text-sm font-medium text-foreground group-hover:text-blue-600 transition-colors block truncate">
                    {inventory.location.name}
                  </span>
                  {inventory.levelId && (
                    <span className="text-xs text-muted-foreground">
                      {getLevelName(inventory.levelId)}
                    </span>
                  )}
                </InfoField>
                <ChevronRight className="w-4 h-4 text-muted-foreground/70 group-hover:text-blue-600 shrink-0" />
              </Link>
            ) : (
              <InfoField
                icon={<MapPin className="w-5 h-5" />}
                color="blue"
                iconSize="md"
              >
                <span className="text-sm font-medium text-foreground block truncate">
                  On Map
                </span>
                {inventory.levelId && (
                  <span className="text-xs text-muted-foreground">
                    {getLevelName(inventory.levelId)}
                  </span>
                )}
              </InfoField>
            )}

            {inventory.coordinates && inventory.levelId && (
              <MapPreview
                coordinates={inventory.coordinates}
                levelId={inventory.levelId}
                marker={{ type: "inventory" }}
              />
            )}
          </div>
        </SectionCard>
      )}

      <SectionCard>
        <span className="text-sm font-medium text-foreground block mb-3">
          Details
        </span>
        <div className="divide-y divide-border">
          <div className="py-3 first:pt-0">
            <span className="text-xs text-muted-foreground block mb-1">
              Category
            </span>
            {inventory.category ? (
              <Link
                href={`/inventory/categories/${inventory.category.id}`}
                className="flex items-center gap-3 group hover:bg-muted/50 -mx-2 px-2 py-1 rounded transition-colors"
              >
                <div className="w-8 h-8 rounded flex items-center justify-center shrink-0 bg-green-600">
                  <Package className="w-4 h-4 text-white" />
                </div>
                <span className="text-sm text-foreground group-hover:text-foreground">
                  {inventory.category.name}
                </span>
                <ChevronRight className="w-4 h-4 text-muted-foreground/70 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
              </Link>
            ) : (
              notSpecified
            )}
          </div>

          <div className="py-3">
            <span className="text-xs text-muted-foreground block mb-1">
              Supplier
            </span>
            {inventory.supplier ? (
              <Link
                href={`/inventory/suppliers/${inventory.supplier.id}`}
                className="flex items-center justify-between group hover:bg-muted/50 -mx-2 px-2 py-1 rounded transition-colors"
              >
                <span className="text-sm text-foreground group-hover:text-foreground">
                  {inventory.supplier.name}
                </span>
                <ChevronRight className="w-4 h-4 text-muted-foreground/70 opacity-0 group-hover:opacity-100 transition-opacity" />
              </Link>
            ) : (
              notSpecified
            )}
          </div>

          <div className="py-3">
            <span className="text-xs text-muted-foreground block mb-1">
              Internal ID
            </span>
            {inventory.internalId ? (
              <span className="text-sm text-foreground font-mono">
                {inventory.internalId}
              </span>
            ) : (
              notSpecified
            )}
          </div>

          <div className="py-3">
            <span className="text-xs text-muted-foreground block mb-1">
              Physical Location
            </span>
            {inventory.physicalLocation ? (
              <span className="text-sm text-foreground">
                {inventory.physicalLocation}
              </span>
            ) : (
              notSpecified
            )}
          </div>

          <div className="py-3">
            <span className="text-xs text-muted-foreground block mb-1">
              Department
            </span>
            {inventory.department ? (
              <Link
                href={`/teams/${inventory.department.id}`}
                className="flex items-center gap-3 group hover:bg-muted/50 -mx-2 px-2 py-1 rounded transition-colors"
              >
                <DepartmentIcon
                  department={inventory.department}
                  containerSize={32}
                  size={16}
                />
                <span className="text-sm text-foreground group-hover:text-foreground">
                  {inventory.department.name}
                </span>
                <ChevronRight className="w-4 h-4 text-muted-foreground/70 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
              </Link>
            ) : (
              notSpecified
            )}
          </div>

          <div className="py-3">
            <span className="text-xs text-muted-foreground block mb-1">
              Created By
            </span>
            {inventory.createdBy ? (
              <Link
                href={`/users/${inventory.createdBy.id}`}
                className="flex items-center gap-3 group hover:bg-muted/50 -mx-2 px-2 py-1 rounded transition-colors"
              >
                <UserAvatar user={inventory.createdBy} size={32} />
                <span className="text-sm text-foreground group-hover:text-foreground">
                  {getFullName(inventory.createdBy)}
                </span>
                <ChevronRight className="w-4 h-4 text-muted-foreground/70 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
              </Link>
            ) : (
              notSpecified
            )}
          </div>

          <div className="py-3 last:pb-0">
            <span className="text-xs text-muted-foreground block mb-1">
              Created
            </span>
            <span className="text-sm text-foreground">
              {formatDate(inventory.createdAt)}
            </span>
          </div>
        </div>
      </SectionCard>

      <SectionCard>
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm text-muted-foreground font-normal">
            Equipment
          </span>
          {canWriteInventory && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setEquipmentDialogOpen(true)}
            >
              {inventory.equipment ? "Edit" : "Add"}
            </Button>
          )}
        </div>
        {inventory.equipment ? (
          <Link
            href={`/equipment/${inventory.equipment.id}`}
            className="flex items-center justify-between hover:bg-muted/50 -mx-4 -mb-4 px-4 py-3 rounded-b-lg transition-colors"
          >
            <InfoField
              icon={<Wrench className="w-5 h-5" />}
              color="orange"
              iconSize="md"
            >
              <span className="text-sm font-medium text-foreground block">
                {inventory.equipment.name}
              </span>
              {inventory.equipment.equipmentType && (
                <span className="text-xs text-muted-foreground">
                  {inventory.equipment.equipmentType.name}
                </span>
              )}
            </InfoField>
            <ChevronRight className="w-5 h-5 text-muted-foreground/70" />
          </Link>
        ) : (
          <InfoField
            icon={<Wrench className="w-5 h-5" />}
            color="orange"
            iconSize="md"
          >
            <span className="text-sm font-medium text-muted-foreground">
              No equipment linked
            </span>
          </InfoField>
        )}
      </SectionCard>

      <SectionCard>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-foreground">
              Attachments
            </span>
            {inventory.media.length > 0 && (
              <span className="text-xs text-muted-foreground">
                ({inventory.media.length})
              </span>
            )}
          </div>
          {canWriteInventory && inventory.media.length > 0 && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setAttachmentsEditMode(!attachmentsEditMode)}
            >
              {attachmentsEditMode ? "Done" : "Edit"}
            </Button>
          )}
        </div>
        <AttachmentsSection
          media={inventory.media}
          onMediaClick={onMediaClick}
          allMediaItems={allMediaItems}
          onUploadComplete={handleUploadComplete}
          onRemove={handleRemoveMedia}
          isEditMode={attachmentsEditMode}
          readonly={!canWriteInventory}
        />
      </SectionCard>

      <LocationPickerDialog
        open={locationDialogOpen}
        onOpenChange={setLocationDialogOpen}
        onSubmit={handleLocationUpdate}
        marker={{ type: "inventory" }}
        isSubmitting={isUpdatingInventory}
        submitButtonText="Update Location"
      />

      <EquipmentSelectorDialog
        open={equipmentDialogOpen}
        onOpenChange={setEquipmentDialogOpen}
        onSelect={handleEquipmentSelect}
        currentEquipment={inventory.equipment || null}
        locationId={inventory.levelId || undefined}
      />

      <Dialog open={qtyDialogOpen} onOpenChange={setQtyDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>
              {qtyDirection === 1 ? "Restock Inventory" : "Use Inventory"}
            </DialogTitle>
            <DialogDescription>
              Enter quantity to {qtyDirection === 1 ? "restock" : "use"}.
              Current on hand: {inventory.quantityOnHand ?? 0}
              {inventory.unit ? ` ${inventory.unit}` : ""}
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Input
              ref={qtyInputRef}
              type="text"
              inputMode="numeric"
              placeholder="Enter quantity"
              value={qtyValue}
              onChange={(e) => handleQtyChange(e.target.value)}
              className="text-center text-3xl h-16 font-bold focus:placeholder-transparent"
              onKeyDown={(e) => {
                if (e.key === "Enter" && qtyValue && !qtyWarning) {
                  handleQtySave();
                }
              }}
            />
            {qtyWarning && (
              <p className="text-sm text-orange-600 mt-2 text-center">
                {qtyWarning}
              </p>
            )}
            {qtyValue && !qtyWarning && (
              <p className="text-sm text-muted-foreground mt-2 text-center">
                New quantity:{" "}
                {(inventory.quantityOnHand ?? 0) +
                  Number(qtyValue) * qtyDirection}
                {inventory.unit ? ` ${inventory.unit}` : ""}
              </p>
            )}
            <div className="mt-4 space-y-2">
              <label className="text-sm font-medium">
                Notes{" "}
                <span className="text-muted-foreground font-normal">
                  (optional)
                </span>
              </label>
              <Textarea
                placeholder={
                  qtyDirection === 1
                    ? "Why are you restocking?"
                    : "What is this being used for?"
                }
                value={qtyNotes}
                onChange={(e) => setQtyNotes(e.target.value)}
                disabled={qtySubmitting}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setQtyDialogOpen(false)}
              disabled={qtySubmitting}
            >
              Cancel
            </Button>
            <Button
              onClick={handleQtySave}
              disabled={!qtyValue || !!qtyWarning || qtySubmitting}
              className={
                qtyDirection === 1
                  ? "bg-green-600 hover:bg-green-700 text-white"
                  : "bg-red-600 hover:bg-red-700 text-white"
              }
            >
              {qtySubmitting ? (
                <Spinner className="h-4 w-4" />
              ) : qtyDirection === 1 ? (
                "Restock"
              ) : (
                "Use"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
