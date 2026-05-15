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
import { cn } from "@/lib/utils";
import type { Equipment } from "@pin/contracts/entities";
import type { EquipmentCondition } from "@pin/contracts/equipment";
import { Loader2, Wrench } from "lucide-react";
import { useState } from "react";

interface LinkEquipmentAtLocationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  equipment: Equipment[];
  locationName: string;
  isLoading: boolean;
  isSubmitting: boolean;
  onSelect: (
    equipment: Equipment,
    conditionUpdate?: { condition: EquipmentCondition } | null,
  ) => void;
  onSkip: () => void;
  hideConditionUpdate?: boolean;
  confirmLabel?: string;
}

export function LinkEquipmentAtLocationDialog({
  open,
  onOpenChange,
  equipment,
  locationName,
  isLoading,
  isSubmitting,
  onSelect,
  onSkip,
  hideConditionUpdate = false,
  confirmLabel = "Create Pin",
}: LinkEquipmentAtLocationDialogProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [condition, setCondition] = useState<EquipmentCondition | null>(null);

  const selectedEquipment = equipment.find((e) => e.id === selectedId) ?? null;
  const hasConditionChanged =
    selectedEquipment && condition && condition !== selectedEquipment.condition;

  const handleSelectEquipment = (id: string) => {
    if (isSubmitting) return;
    if (selectedId === id) {
      setSelectedId(null);
      setCondition(null);
    } else {
      const item = equipment.find((e) => e.id === id);
      setSelectedId(id);
      setCondition(item?.condition ?? null);
    }
  };

  const handleSkip = () => {
    setSelectedId(null);
    setCondition(null);
    onSkip();
  };

  const handleLink = () => {
    if (selectedEquipment) {
      const conditionUpdate = hasConditionChanged
        ? { condition: condition! }
        : null;
      onSelect(selectedEquipment, conditionUpdate);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!isSubmitting) onOpenChange(next);
      }}
    >
      <DialogContent
        className="sm:max-w-lg max-h-[80vh] flex flex-col"
        onInteractOutside={(e) => {
          if (isSubmitting) e.preventDefault();
        }}
      >
        <DialogHeader>
          <DialogTitle>Link Equipment</DialogTitle>
        </DialogHeader>

        <div className="flex items-start gap-2 rounded-lg border border-blue-500/20 bg-blue-500/5 p-3">
          <Wrench className="mt-0.5 h-4 w-4 shrink-0 text-blue-500" />
          <p className="text-xs text-blue-600 dark:text-blue-400">
            There {equipment.length === 1 ? "is" : "are"}{" "}
            <span className="font-semibold">{equipment.length}</span> equipment
            item{equipment.length !== 1 ? "s" : ""} at{" "}
            <span className="font-semibold">
              {locationName || "this location"}
            </span>
            . Would you like to link one to this pin?
          </p>
        </div>

        {isLoading ? (
          <div className="flex-1 flex items-center justify-center py-8">
            <Spinner className="h-6 w-6" />
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto space-y-2 py-1">
            {equipment.map((item) => (
              <div
                key={item.id}
                className={cn(
                  "cursor-pointer rounded-lg border-2 transition-colors",
                  selectedId === item.id
                    ? "border-orange-500"
                    : "border-transparent",
                )}
                onClick={() => handleSelectEquipment(item.id)}
              >
                <EquipmentCard equipment={item} interactive={false} />
              </div>
            ))}
          </div>
        )}

        {selectedEquipment && condition && !hideConditionUpdate && (
          <div className="space-y-2 border-t pt-3">
            <label className="text-sm font-medium">Equipment Condition</label>
            <ConditionSelector
              value={condition}
              onChange={setCondition}
              disabled={isSubmitting}
            />
          </div>
        )}

        <DialogFooter className="gap-3">
          <Button
            variant="outline"
            onClick={handleSkip}
            disabled={isSubmitting}
          >
            Skip
          </Button>
          <Button onClick={handleLink} disabled={!selectedId || isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {!hideConditionUpdate && hasConditionChanged
              ? `Update & ${confirmLabel}`
              : `Link & ${confirmLabel}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
