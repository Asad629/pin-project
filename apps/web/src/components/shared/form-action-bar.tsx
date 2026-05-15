"use client";

import { Button } from "@/components/ui/button";
import { getLevelShortName } from "@/lib/levels";
import type { Equipment } from "@pin/contracts/entities";
import { Loader2, MapPin } from "lucide-react";

interface FormActionBarProps {
  hasEquipmentLocation: boolean;
  equipment: Equipment | null;
  isPending: boolean;
  submitLabel: string;
  onCancel: () => void;
  onEquipmentSubmit: () => void;
  onSelectLocation: () => void;
}

export function FormActionBar({
  hasEquipmentLocation,
  equipment,
  isPending,
  submitLabel,
  onCancel,
  onEquipmentSubmit,
  onSelectLocation,
}: FormActionBarProps) {
  const equipmentLocationName = equipment?.location?.name;
  const equipmentLevelId = equipment?.levelId;
  const equipmentLevelName = equipmentLevelId
    ? getLevelShortName(equipmentLevelId)
    : null;

  return (
    <div className="pt-3">
      {hasEquipmentLocation ? (
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-4 border rounded-lg bg-surface">
            <div className="h-10 w-10 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
              <MapPin className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0 space-y-1">
              <p className="text-sm font-medium">Using Equipment Location</p>
              <p className="text-xs text-muted-foreground">{equipment?.name}</p>
              {(equipmentLocationName || equipmentLevelName) && (
                <p className="text-xs text-muted-foreground">
                  {equipmentLocationName || "Unspecified"}
                  {equipmentLevelName && <> • {equipmentLevelName}</>}
                </p>
              )}
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={onEquipmentSubmit}
              disabled={isPending}
            >
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {submitLabel}
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button type="button" onClick={onSelectLocation} disabled={isPending}>
            <MapPin className="mr-2 h-4 w-4" />
            Select Location
          </Button>
        </div>
      )}
    </div>
  );
}
