"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import type { EquipmentCondition } from "@pin/contracts/equipment";
import { useState } from "react";
import { ConditionSelector } from "../condition-selector";

interface ChangeConditionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentCondition: EquipmentCondition;
  onSubmit: (data: {
    condition: EquipmentCondition;
    notes?: string;
  }) => Promise<void>;
  isSubmitting: boolean;
}

export function ChangeConditionDialog({
  open,
  onOpenChange,
  currentCondition,
  onSubmit,
  isSubmitting,
}: ChangeConditionDialogProps) {
  const [condition, setCondition] =
    useState<EquipmentCondition>(currentCondition);
  const [notes, setNotes] = useState("");

  const hasChanged = condition !== currentCondition;

  const handleSubmit = async () => {
    if (!hasChanged) return;

    await onSubmit({
      condition,
      ...(notes.trim() ? { notes: notes.trim() } : {}),
    });

    setNotes("");
    onOpenChange(false);
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setCondition(currentCondition);
      setNotes("");
    }
    onOpenChange(nextOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Update Condition</DialogTitle>
          <DialogDescription>
            Change the equipment condition. A note will be automatically added.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <label className="text-sm font-medium">Condition</label>
            <ConditionSelector
              value={condition}
              onChange={setCondition}
              disabled={isSubmitting}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">
              Notes{" "}
              <span className="text-muted-foreground font-normal">
                (optional)
              </span>
            </label>
            <Textarea
              placeholder="What happened? Why is the condition changing?"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              disabled={isSubmitting}
              rows={3}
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
          <Button onClick={handleSubmit} disabled={!hasChanged || isSubmitting}>
            {isSubmitting ? (
              <span className="inline-flex items-center gap-2">
                <Spinner className="h-4 w-4" />
                Updating
              </span>
            ) : (
              "Update Condition"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
