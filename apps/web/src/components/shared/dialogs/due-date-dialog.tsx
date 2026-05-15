"use client";

import { DatePicker } from "@/components/pins/create/date-picker";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useState } from "react";

interface DueDateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  value: Date | null;
  onSave: (date: Date) => void | Promise<void>;
  isLoading?: boolean;
}

export function DueDateDialog({
  open,
  onOpenChange,
  value,
  onSave,
  isLoading = false,
}: DueDateDialogProps) {
  const [date, setDate] = useState<Date | null>(value);

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) {
      setDate(value);
    }
    onOpenChange(nextOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{value ? "Edit Due Date" : "Add Due Date"}</DialogTitle>
        </DialogHeader>
        <div className="py-2">
          <DatePicker
            value={date}
            onChange={setDate}
            placeholder="Select due date"
          />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={() => date && onSave(date)}
            disabled={!date || isLoading}
          >
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
