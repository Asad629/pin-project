"use client";

import { AlertBox } from "@/components/shared/alert-box";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Spinner } from "@/components/ui/spinner";
import { useAlert } from "@/hooks/use-alert";
import type { DeleteSeriesRequest } from "@pin/contracts/series";
import { AlertCircle, Trash2 } from "lucide-react";
import { useState } from "react";

interface DeleteSeriesFormProps {
  onSubmit: (params: DeleteSeriesRequest) => Promise<unknown>;
  isPending?: boolean;
  onBack: () => void;
  onClose: () => void;
}

type DeleteOption = "keep" | "cancel";

export function DeleteSeriesForm({
  onSubmit,
  isPending = false,
  onBack,
  onClose,
}: DeleteSeriesFormProps) {
  const { showAlert } = useAlert();
  const [deleteOption, setDeleteOption] = useState<DeleteOption>("keep");

  const handleSubmit = async () => {
    try {
      await onSubmit({ cancelOpenInstances: deleteOption === "cancel" });
      showAlert("Series deleted successfully", "default");
      onClose();
    } catch (error) {
      showAlert(
        error instanceof Error ? error.message : "Failed to delete series",
        "destructive",
      );
    }
  };

  return (
    <div className="space-y-6">
      <AlertBox
        variant="warning"
        title="Deleting this series"
        icon={
          <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
        }
      >
        This will permanently remove the series configuration. This action
        cannot be undone.
      </AlertBox>

      <div className="space-y-2">
        <p className="text-sm font-medium">
          What should happen to open instances?
        </p>

        <RadioGroup
          value={deleteOption}
          onValueChange={(v) => setDeleteOption(v as DeleteOption)}
        >
          <div className="space-y-3">
            <label
              htmlFor="keep"
              className="flex items-start gap-3 p-4 rounded-lg border cursor-pointer hover:bg-muted/50 transition-colors"
            >
              <RadioGroupItem value="keep" id="keep" className="mt-0.5" />
              <div className="flex-1">
                <p className="font-medium text-sm">Keep existing instances</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Open pins remain active and can still be completed
                </p>
              </div>
            </label>

            <label
              htmlFor="cancel"
              className="flex items-start gap-3 p-4 rounded-lg border cursor-pointer hover:bg-muted/50 transition-colors"
            >
              <RadioGroupItem value="cancel" id="cancel" className="mt-0.5" />
              <div className="flex-1">
                <p className="font-medium text-sm">
                  Cancel all active instances
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  All active instances will be cancelled
                </p>
              </div>
            </label>
          </div>
        </RadioGroup>
      </div>

      <div className="flex justify-end gap-3 pt-4">
        <Button variant="outline" onClick={onBack} disabled={isPending}>
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={isPending}
          variant="destructive"
        >
          {isPending ? (
            <Spinner className="h-4 w-4 mr-2" />
          ) : (
            <Trash2 className="h-4 w-4 mr-2" />
          )}
          {deleteOption === "cancel"
            ? "Cancel Instances & Delete"
            : "Delete Series"}
        </Button>
      </div>
    </div>
  );
}
