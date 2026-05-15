"use client";

import { AttachmentsSection } from "@/components/shared/attachments";
import { DepartmentIcon } from "@/components/shared/avatars/department-icon";
import { UserAvatar } from "@/components/shared/avatars/user-avatar";
import { SectionCard } from "@/components/shared/cards/section-card";
import { LocationPickerDialog } from "@/components/shared/dialogs/location-picker-dialog";
import { InfoField } from "@/components/shared/info-field";
import { MapPreview } from "@/components/shared/map/map-preview";
import { Button } from "@/components/ui/button";
import { useHasPermission } from "@/hooks/use-auth-access";
import Colors from "@/lib/colors";
import { EQUIPMENT_CONDITION_COLORS } from "@/lib/constants/equipment";
import { getLevelName } from "@/lib/levels";
import { cn, formatDate, getFullName } from "@/lib/utils";
import type { Equipment, Media } from "@pin/contracts/entities";
import {
  Calendar,
  ChevronDown,
  ChevronRight,
  MapPin,
  Wrench,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

interface EquipmentInfoTabProps {
  equipment: Equipment;
  allMediaItems: Media[];
  onMediaClick: (index: number) => void;
  updateEquipment: (updateObject: {
    coordinates?: string;
    levelId?: string;
    mappedinLocationId?: string | null;
    [key: string]: unknown;
  }) => Promise<unknown>;
  isUpdatingEquipment: boolean;
  updateMedia: (params: {
    operation: "add" | "remove";
    mediaIds: string[];
  }) => Promise<unknown>;
  isUpdatingMedia: boolean;
  onConditionClick: () => void;
}

export function EquipmentInfoTab({
  equipment,
  allMediaItems,
  onMediaClick,
  updateEquipment,
  isUpdatingEquipment,
  updateMedia,
  onConditionClick,
}: EquipmentInfoTabProps) {
  const canWriteEquipment = useHasPermission("equipment.write");
  const [attachmentsEditMode, setAttachmentsEditMode] = useState(false);
  const [locationDialogOpen, setLocationDialogOpen] = useState(false);

  const notSpecified = (
    <span className="text-sm text-muted-foreground/70">Not specified</span>
  );

  const handleUploadComplete = async (newMedia: Media[]) => {
    try {
      await updateMedia({
        operation: "add",
        mediaIds: newMedia.map((m) => m.id!).filter(Boolean),
      });
    } catch (error) {
      throw error; // Let AttachmentsSection handle the error display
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
      await updateEquipment({
        coordinates: location.coordinates,
        levelId: location.levelId,
        mappedinLocationId: location.mappedinLocationId,
      });
      setLocationDialogOpen(false);
    } catch (error) {
      console.error("Failed to update location:", error);
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        {canWriteEquipment ? (
          <button
            onClick={onConditionClick}
            className={cn(
              "flex items-center gap-1.5 px-3 py-2 rounded-full cursor-pointer transition-colors",
              EQUIPMENT_CONDITION_COLORS[equipment.condition || "GOOD"] || "",
            )}
          >
            <span className="text-xs font-medium">
              {(equipment.condition || "GOOD").replace("_", " ")}
            </span>
            <ChevronDown className="w-3 h-3" />
          </button>
        ) : (
          <div
            className={cn(
              "flex items-center gap-1.5 px-3 py-2 rounded-full",
              EQUIPMENT_CONDITION_COLORS[equipment.condition || "GOOD"] || "",
            )}
          >
            <span className="text-xs font-medium">
              {(equipment.condition || "GOOD").replace("_", " ")}
            </span>
          </div>
        )}
      </div>

      {(equipment.location || equipment.levelId) && (
        <SectionCard>
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-foreground">
              Location
            </span>
            {canWriteEquipment && (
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
            {equipment.location ? (
              <Link
                href={`/locations/${equipment.location.id}`}
                className="flex items-center gap-3 group"
              >
                <InfoField
                  icon={<MapPin className="w-5 h-5" />}
                  color="blue"
                  iconSize="md"
                >
                  <span className="text-sm font-medium text-foreground group-hover:text-blue-600 transition-colors block truncate">
                    {equipment.location.name}
                  </span>
                  {equipment.levelId && (
                    <span className="text-xs text-muted-foreground">
                      {getLevelName(equipment.levelId)}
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
                {equipment.levelId && (
                  <span className="text-xs text-muted-foreground">
                    {getLevelName(equipment.levelId)}
                  </span>
                )}
              </InfoField>
            )}

            {equipment.coordinates && equipment.levelId && (
              <MapPreview
                coordinates={equipment.coordinates}
                levelId={equipment.levelId}
                marker={{
                  type: "equipment",
                  equipmentType: equipment.equipmentType,
                }}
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
              Type
            </span>
            {equipment.equipmentType ? (
              <Link
                href={`/equipment/types/${equipment.equipmentType.id}`}
                className="flex items-center gap-3 group hover:bg-muted/50 -mx-2 px-2 py-1 rounded transition-colors"
              >
                <div
                  className="w-8 h-8 rounded flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor:
                      equipment.equipmentType.color || Colors.orange.medium,
                  }}
                >
                  {equipment.equipmentType.icon ? (
                    <Image
                      src={equipment.equipmentType.icon}
                      alt={equipment.equipmentType.name}
                      width={16}
                      height={16}
                      style={{ filter: "brightness(0) invert(1)" }}
                      unoptimized
                    />
                  ) : (
                    <Wrench className="w-4 h-4 text-white" />
                  )}
                </div>
                <span className="text-sm text-foreground group-hover:text-foreground">
                  {equipment.equipmentType.name}
                </span>
                <ChevronRight className="w-4 h-4 text-muted-foreground/70 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
              </Link>
            ) : (
              notSpecified
            )}
          </div>

          <div className="py-3">
            <span className="text-xs text-muted-foreground block mb-1">
              Manufacturer
            </span>
            {equipment.manufacturer ? (
              <Link
                href={`/equipment/manufacturers/${equipment.manufacturer.id}`}
                className="flex items-center justify-between group hover:bg-muted/50 -mx-2 px-2 py-1 rounded transition-colors"
              >
                <span className="text-sm text-foreground group-hover:text-foreground">
                  {equipment.manufacturer.name}
                </span>
                <div className="flex items-center gap-2">
                  {equipment.manufacturer.logo && (
                    <Image
                      src={equipment.manufacturer.logo}
                      alt={equipment.manufacturer.name}
                      width={80}
                      height={32}
                      className="h-6 w-auto object-contain"
                      unoptimized
                    />
                  )}
                  <ChevronRight className="w-4 h-4 text-muted-foreground/70 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </Link>
            ) : (
              notSpecified
            )}
          </div>

          <div className="py-3">
            <span className="text-xs text-muted-foreground block mb-1">
              Model
            </span>
            {equipment.modelName ? (
              <span className="text-sm text-foreground">
                {equipment.modelName}
              </span>
            ) : (
              notSpecified
            )}
          </div>

          <div className="py-3">
            <span className="text-xs text-muted-foreground block mb-1">
              Serial Number
            </span>
            {equipment.serialNumber ? (
              <span className="text-sm text-foreground font-mono">
                {equipment.serialNumber}
              </span>
            ) : (
              notSpecified
            )}
          </div>

          <div className="py-3">
            <span className="text-xs text-muted-foreground block mb-1">
              Capital Cost
            </span>
            {equipment.capitalCost != null ? (
              <span className="text-sm text-foreground">
                {new Intl.NumberFormat("en-US", {
                  style: "currency",
                  currency: "USD",
                }).format(Number(equipment.capitalCost))}
              </span>
            ) : (
              notSpecified
            )}
          </div>

          <div className="py-3">
            <span className="text-xs text-muted-foreground block mb-1">
              Departments
            </span>
            {equipment.departments && equipment.departments.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {equipment.departments.map((dept) => (
                  <Link
                    key={dept.id}
                    href={`/teams/${dept.id}`}
                    className="flex items-center gap-2 group hover:bg-muted/50 px-2 py-1 rounded transition-colors"
                  >
                    <DepartmentIcon
                      department={dept}
                      containerSize={24}
                      size={12}
                    />
                    <span className="text-sm text-foreground group-hover:text-foreground">
                      {dept.name}
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              notSpecified
            )}
          </div>

          <div className="py-3">
            <span className="text-xs text-muted-foreground block mb-1">
              Created By
            </span>
            {equipment.createdBy ? (
              <Link
                href={`/users/${equipment.createdBy.id}`}
                className="flex items-center gap-3 group hover:bg-muted/50 -mx-2 px-2 py-1 rounded transition-colors"
              >
                <UserAvatar user={equipment.createdBy} size={32} />
                <span className="text-sm text-foreground group-hover:text-foreground">
                  {getFullName(equipment.createdBy)}
                </span>
                <ChevronRight className="w-4 h-4 text-muted-foreground/70 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
              </Link>
            ) : (
              notSpecified
            )}
          </div>

          <div className="py-3">
            <span className="text-xs text-muted-foreground block mb-1">
              Install Date
            </span>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-muted-foreground/70" />
              {equipment.installDate ? (
                <span className="text-sm text-foreground">
                  {formatDate(equipment.installDate)}
                </span>
              ) : (
                notSpecified
              )}
            </div>
          </div>

          <div className="py-3">
            <span className="text-xs text-muted-foreground block mb-1">
              Last Maintenance
            </span>
            <div className="flex items-center gap-2">
              <Wrench className="w-4 h-4 text-muted-foreground/70" />
              {equipment.lastMaintenanceDate ? (
                <span className="text-sm text-foreground">
                  {formatDate(equipment.lastMaintenanceDate)}
                </span>
              ) : (
                notSpecified
              )}
            </div>
          </div>

          <div className="py-3">
            <span className="text-xs text-muted-foreground block mb-1">
              End of Life
            </span>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-red-400" />
              {equipment.endOfLifeDate ? (
                <span className="text-sm text-foreground">
                  {formatDate(equipment.endOfLifeDate)}
                </span>
              ) : (
                notSpecified
              )}
            </div>
          </div>

          <div className="py-3 last:pb-0">
            <span className="text-xs text-muted-foreground block mb-1">
              Created
            </span>
            <span className="text-sm text-foreground">
              {formatDate(equipment.createdAt)}
            </span>
          </div>
        </div>
      </SectionCard>

      {/* Attachments */}
      <SectionCard>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-foreground">
              Attachments
            </span>
            {equipment.media.length > 0 && (
              <span className="text-xs text-muted-foreground">
                ({equipment.media.length})
              </span>
            )}
          </div>
          {canWriteEquipment && equipment.media.length > 0 && (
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
          media={equipment.media}
          onMediaClick={onMediaClick}
          allMediaItems={allMediaItems}
          onUploadComplete={handleUploadComplete}
          onRemove={handleRemoveMedia}
          isEditMode={attachmentsEditMode}
          readonly={!canWriteEquipment}
        />
      </SectionCard>

      {/* Location Picker Dialog */}
      <LocationPickerDialog
        open={locationDialogOpen}
        onOpenChange={setLocationDialogOpen}
        onSubmit={handleLocationUpdate}
        marker={{ type: "equipment", equipmentType: equipment.equipmentType }}
        isSubmitting={isUpdatingEquipment}
        submitButtonText="Update Location"
      />
    </>
  );
}
