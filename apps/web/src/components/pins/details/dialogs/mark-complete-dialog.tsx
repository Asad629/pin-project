"use client";

import { ConditionSelector } from "@/components/equipment/condition-selector";
import { AttachmentsSection } from "@/components/shared/attachments";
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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { EQUIPMENT_CONDITION_COLORS } from "@/lib/constants/equipment";
import type { Equipment, Media } from "@pin/contracts/entities";
import type { EquipmentCondition } from "@pin/contracts/equipment";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";

const CHAR_LIMIT = 500;

interface MarkCompleteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: {
    noteContent: string;
    mediaIds: string[];
    timeSpentMinutes?: number;
    equipmentCondition?: EquipmentCondition;
  }) => Promise<void>;
  pinTitle: string;
  equipment?: Equipment | null;
}

const conditionLabels: Record<EquipmentCondition, string> = {
  EXCELLENT: "Excellent",
  GOOD: "Good",
  POOR: "Poor",
  OUT_OF_SERVICE: "Out of Service",
};

export function MarkCompleteDialog({
  open,
  onOpenChange,
  onSubmit,
  pinTitle,
  equipment,
}: MarkCompleteDialogProps) {
  const [noteText, setNoteText] = useState("");
  const [media, setMedia] = useState<Media[]>([]);
  const [mediaIds, setMediaIds] = useState<string[]>([]);
  const [hours, setHours] = useState("");
  const [minutes, setMinutes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedCondition, setSelectedCondition] =
    useState<EquipmentCondition | null>(null);

  useEffect(() => {
    if (open && equipment) {
      setSelectedCondition(equipment.condition);
    }
  }, [open, equipment]);

  const hasConditionChanged =
    equipment && selectedCondition
      ? selectedCondition !== equipment.condition
      : false;

  const remainingChars = Math.max(0, CHAR_LIMIT - noteText.length);
  const isCharLimitExceeded = noteText.length > CHAR_LIMIT;

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const hoursNum = parseInt(hours) || 0;
      const minutesNum = parseInt(minutes) || 0;
      const timeSpentMinutes = hoursNum * 60 + minutesNum;

      await onSubmit({
        noteContent: noteText.trim(),
        mediaIds,
        timeSpentMinutes: timeSpentMinutes > 0 ? timeSpentMinutes : undefined,
        equipmentCondition: hasConditionChanged
          ? selectedCondition!
          : undefined,
      });

      setNoteText("");
      setMedia([]);
      setMediaIds([]);
      setHours("");
      setMinutes("");
      setSelectedCondition(null);
      onOpenChange(false);
    } catch (error) {
      console.error("Failed to mark complete:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isSubmitDisabled =
    isCharLimitExceeded ||
    isSubmitting ||
    (hours !== "" && parseInt(hours) < 0) ||
    (minutes !== "" && parseInt(minutes) < 0);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Mark Complete</DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            {pinTitle}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Notes */}
          <div className="space-y-2">
            <Label>Notes</Label>
            <Textarea
              placeholder="Add notes about the completed pin..."
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              rows={6}
              className="resize-none"
            />
            {!isCharLimitExceeded && (
              <p className="text-xs text-muted-foreground">
                {remainingChars} characters remaining
              </p>
            )}
            {isCharLimitExceeded && (
              <p className="text-xs text-destructive">
                Character limit exceeded
              </p>
            )}
          </div>

          {/* Time to complete */}
          <div className="space-y-2">
            <Label>Time to complete</Label>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  min="0"
                  placeholder="0"
                  value={hours}
                  onChange={(e) => setHours(e.target.value)}
                  className="w-20"
                />
                <span className="text-sm text-muted-foreground">hours</span>
              </div>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  min="0"
                  max="59"
                  placeholder="0"
                  value={minutes}
                  onChange={(e) => setMinutes(e.target.value)}
                  className="w-20"
                />
                <span className="text-sm text-muted-foreground">minutes</span>
              </div>
            </div>
          </div>

          {/* Media Attachments */}
          <AttachmentsSection
            media={media}
            onUploadComplete={(newMedia) => {
              const updatedMedia = [...media, ...newMedia];
              setMedia(updatedMedia);
              const newMediaIds = updatedMedia
                .map((m) => m.id!)
                .filter(Boolean);
              setMediaIds(newMediaIds);
            }}
            onRemove={(removedMedia) => {
              const updatedMedia = media.filter(
                (m) => m.id !== removedMedia.id,
              );
              setMedia(updatedMedia);
              const newMediaIds = updatedMedia
                .map((m) => m.id!)
                .filter(Boolean);
              setMediaIds(newMediaIds);
            }}
            showDragDrop={true}
            skipConfirmation={true}
            label="Attachments"
          />

          {/* Equipment Condition */}
          {equipment && selectedCondition && (
            <div className="space-y-3">
              <Label>Equipment condition</Label>
              <div className="flex items-center gap-3 rounded-lg border p-3">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">
                    {equipment.name}
                  </p>
                  {equipment.equipmentType && (
                    <p className="text-xs text-muted-foreground truncate">
                      {equipment.equipmentType.name}
                    </p>
                  )}
                </div>
                <span
                  className={`text-xs font-medium px-2 py-0.5 rounded-full border ${EQUIPMENT_CONDITION_COLORS[equipment.condition]}`}
                >
                  {conditionLabels[equipment.condition]}
                </span>
              </div>
              <ConditionSelector
                value={selectedCondition}
                onChange={setSelectedCondition}
              />
              {hasConditionChanged && (
                <p className="text-xs text-muted-foreground">
                  Condition will be updated from{" "}
                  <span className="font-medium">
                    {conditionLabels[equipment.condition]}
                  </span>{" "}
                  to{" "}
                  <span className="font-medium">
                    {conditionLabels[selectedCondition!]}
                  </span>
                </p>
              )}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitDisabled}
            className="bg-green-600 hover:bg-green-700"
          >
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {hasConditionChanged ? "Complete & Update" : "Mark Complete"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
