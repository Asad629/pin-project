import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

interface MapSelectionDialogProps<T extends { id: string }> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  colorClass: string;
  countText: string;
  items: T[];
  onSelect: (id: string) => void;
  renderItem: (item: T) => ReactNode;
}

export function MapSelectionDialog<T extends { id: string }>({
  open,
  onOpenChange,
  title,
  colorClass,
  countText,
  items,
  onSelect,
  renderItem,
}: MapSelectionDialogProps<T>) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <div className={`${colorClass} px-4 py-3 rounded-md mb-4`}>
          <p className="text-sm text-center text-foreground">{countText}</p>
        </div>
        <div className="max-h-100 overflow-y-auto">
          <div className="space-y-0">
            {items.map((item) => (
              <button
                key={item.id}
                onClick={() => onSelect(item.id)}
                className="w-full flex items-center gap-3 p-3 hover:bg-muted/50 rounded-md transition-colors text-left"
              >
                {renderItem(item)}
                <ChevronRight className="w-4 h-4 text-muted-foreground/70 shrink-0" />
              </button>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
