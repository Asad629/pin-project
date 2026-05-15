"use client";

import { usePinDetails } from "@/components/pins/hooks/use-pin-details";
import { AlertBox } from "@/components/shared/alert-box";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Spinner } from "@/components/ui/spinner";
import { useAlert } from "@/hooks/use-alert";
import { formatDateAtTime } from "@/lib/utils";
import type { Pin } from "@pin/contracts/entities";
import { AlertCircle } from "lucide-react";
import { useState } from "react";

interface CancelInstanceFormProps {
  pin: Pin;
  onBack: () => void;
  onClose: () => void;
}

const CANCELLATION_REASONS = [
  { value: "equipment-unavailable", label: "Equipment unavailable" },
  { value: "weather-conditions", label: "Weather conditions" },
  { value: "no-access", label: "No access to location" },
  { value: "staffing-shortage", label: "Staffing shortage" },
  { value: "already-completed", label: "Already completed recently" },
  { value: "other", label: "Other" },
];

export function CancelInstanceForm({
  pin,
  onBack,
  onClose,
}: CancelInstanceFormProps) {
  const { showAlert } = useAlert();
  const { cancelInstance, isCancellingInstance } = usePinDetails(pin.id);
  const [selectedReason, setSelectedReason] = useState<string>(
    "equipment-unavailable",
  );
  const [customReason, setCustomReason] = useState<string>("");

  const handleSubmit = async () => {
    const reason =
      selectedReason === "other"
        ? customReason
        : CANCELLATION_REASONS.find((r) => r.value === selectedReason)?.label ||
          selectedReason;

    try {
      await cancelInstance({ pinId: pin.id, reason });
      showAlert("Instance cancelled successfully", "default");
      onClose();
    } catch (error) {
      showAlert(
        error instanceof Error ? error.message : "Failed to cancel instance",
        "destructive",
      );
    }
  };

  const instanceDate = pin.dueDateTime
    ? formatDateAtTime(pin.dueDateTime)
    : "No due date";
  const locationName = pin.location?.name || "Unknown location";

  return (
    <div className="space-y-6">
      {/* Warning Box */}
      <AlertBox
        variant="error"
        title="You're about to cancel:"
        titleClassName="text-sm font-semibold text-red-600"
        icon={<AlertCircle className="h-5 w-5 text-red-600" />}
        className="gap-3"
      >
        <p className="text-sm text-foreground">
          {instanceDate} &bull; {locationName}
        </p>
      </AlertBox>

      {/* Cancellation Reason Selection */}
      <div className="space-y-3">
        <Label className="text-sm font-medium text-muted-foreground">
          Reason for canceling
        </Label>
        <RadioGroup
          value={selectedReason}
          onValueChange={setSelectedReason}
          className="space-y-2"
        >
          {CANCELLATION_REASONS.map((reason) => (
            <label
              key={reason.value}
              htmlFor={reason.value}
              className="flex items-center gap-3 p-3 rounded-lg border cursor-pointer hover:bg-muted/50 transition-colors"
            >
              <RadioGroupItem value={reason.value} id={reason.value} />
              <span className="text-sm">{reason.label}</span>
            </label>
          ))}
        </RadioGroup>
      </div>

      {/* Custom Reason Input */}
      {selectedReason === "other" && (
        <div className="space-y-2">
          <input
            id="custom-reason"
            type="text"
            value={customReason}
            onChange={(e) => setCustomReason(e.target.value)}
            placeholder="Please specify..."
            className="w-full px-4 py-3 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex justify-end gap-3 pt-4">
        <Button
          variant="outline"
          onClick={onBack}
          disabled={isCancellingInstance}
        >
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={isCancellingInstance}
          variant="destructive"
        >
          {isCancellingInstance && <Spinner className="h-4 w-4 mr-2" />}
          Cancel Instance
        </Button>
      </div>
    </div>
  );
}
