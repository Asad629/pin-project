"use client";

import { ConditionSelector } from "@/components/equipment/condition-selector";
import { EquipmentCard } from "@/components/shared/cards/equipment-card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import type { Equipment } from "@pin/contracts/entities";
import type { EquipmentCondition } from "@pin/contracts/equipment";
import { MapPin } from "lucide-react";
import { useCallback, useState } from "react";

interface LinkEquipmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  equipment: Equipment | null;
  onConfirm: (newCondition: EquipmentCondition | null) => void;
  isSubmitting: boolean;
}

export function LinkEquipmentDialog({
  open,
  onOpenChange,
  equipment,
  onConfirm,
  isSubmitting,
}: LinkEquipmentDialogProps) {
  const [condition, setCondition] = useState<EquipmentCondition | null>(null);

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (!nextOpen) {
        setCondition(null);
      }
      onOpenChange(nextOpen);
    },
    [onOpenChange],
  );

  if (!equipment) return null;

  const activeCondition = condition ?? equipment.condition;
  const hasConditionChanged = activeCondition !== equipment.condition;
  const hasEquipmentLocation = !!(equipment.locationId && equipment.location);

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Link Equipment</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {hasEquipmentLocation && (
            <div className="flex items-start gap-2 rounded-lg border border-blue-500/20 bg-blue-500/5 p-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-500" />
              <p className="text-xs text-blue-600 dark:text-blue-400">
                Linking will update the pin&apos;s location to match this
                equipment&apos;s location.
              </p>
            </div>
          )}

          <EquipmentCard equipment={equipment} interactive={false} />

          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">
              Update condition <span className="font-normal">(optional)</span>
            </label>
            <ConditionSelector
              value={activeCondition}
              onChange={setCondition}
              disabled={isSubmitting}
            />
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => handleOpenChange(false)}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            onClick={() =>
              onConfirm(hasConditionChanged ? activeCondition : null)
            }
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <span className="inline-flex items-center gap-2">
                <Spinner className="h-4 w-4" />
                Linking
              </span>
            ) : hasConditionChanged ? (
              "Update & Link"
            ) : (
              "Link Equipment"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
