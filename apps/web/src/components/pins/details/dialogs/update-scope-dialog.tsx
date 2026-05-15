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
import { formatDate } from "@/lib/utils";
import { FileText, Repeat } from "lucide-react";

type UpdateScope = "this_instance" | "this_and_future";

interface UpdateScopeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (scope: UpdateScope) => void;
  instanceDate?: string | null;
}

export function UpdateScopeDialog({
  open,
  onOpenChange,
  onConfirm,
  instanceDate,
}: UpdateScopeDialogProps) {
  const formattedDate = instanceDate ? formatDate(instanceDate) : "this pin";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md max-w-[90vw]">
        <DialogHeader>
          <DialogTitle>Update Recurring Pin</DialogTitle>
          <DialogDescription>
            Choose which instances to update:
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-4">
          <Button
            variant="outline"
            className="w-full h-auto py-4 px-4 flex items-start gap-3 whitespace-normal"
            onClick={() => {
              onConfirm("this_instance");
              onOpenChange(false);
            }}
          >
            <FileText className="h-5 w-5 mt-0.5 shrink-0" />
            <div className="text-left flex-1 min-w-0">
              <div className="font-semibold mb-1">This instance only</div>
              <div className="text-sm text-muted-foreground font-normal wrap-break-word">
                Update only {formattedDate}
              </div>
            </div>
          </Button>

          <Button
            variant="outline"
            className="w-full h-auto py-4 px-4 flex items-start gap-3 whitespace-normal"
            onClick={() => {
              onConfirm("this_and_future");
              onOpenChange(false);
            }}
          >
            <Repeat className="h-5 w-5 mt-0.5 shrink-0" />
            <div className="text-left flex-1 min-w-0">
              <div className="font-semibold mb-1">
                This and all future instances
              </div>
              <div className="text-sm text-muted-foreground font-normal wrap-break-word">
                Update {formattedDate} and all future occurrences
              </div>
            </div>
          </Button>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
