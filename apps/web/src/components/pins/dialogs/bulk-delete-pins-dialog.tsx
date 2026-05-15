import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface BulkDeletePinsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDelete: () => void;
  isDeleting: boolean;
  count: number;
  titles?: string[];
}

export function BulkDeletePinsDialog({
  open,
  onOpenChange,
  onDelete,
  isDeleting,
  count,
  titles,
}: BulkDeletePinsDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            Delete {count} {count === 1 ? "Pin" : "Pins"}
          </DialogTitle>
          <DialogDescription>
            Are you sure you want to delete {count}{" "}
            {count === 1 ? "pin" : "pins"}? This action cannot be undone.
          </DialogDescription>
        </DialogHeader>
        {titles && titles.length > 0 && (
          <ul className="max-h-48 overflow-y-auto space-y-1 py-2">
            {titles.map((title, i) => (
              <li
                key={i}
                className="text-sm text-muted-foreground truncate px-1"
              >
                &bull; {title || "Untitled"}
              </li>
            ))}
          </ul>
        )}
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isDeleting}
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={onDelete}
            disabled={isDeleting}
          >
            {isDeleting ? "Deleting..." : "Delete"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
