"use client";

import { cn } from "@/lib/utils";
import {
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
} from "@dnd-kit/sortable";
import { GripVertical } from "lucide-react";

/**
 * Shared hook for DnD Kit sensors configuration
 */
export function useSortableSensors() {
  return useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );
}

/**
 * Shared handler for drag end events that reorders items
 */
export function createDragEndHandler<T extends { id: string }>(
  items: T[],
  onReorder: (items: T[]) => void,
) {
  return (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = items.findIndex((item) => item.id === active.id);
      const newIndex = items.findIndex((item) => item.id === over.id);

      const reorderedItems = arrayMove(items, oldIndex, newIndex);
      onReorder(reorderedItems);
    }
  };
}

/**
 * Shared drag handle component
 */
type UseSortableReturn = ReturnType<typeof useSortable>;
interface DragHandleProps {
  attributes: React.HTMLAttributes<HTMLButtonElement>;
  listeners?: UseSortableReturn["listeners"];
  className?: string;
}

export function DragHandle({
  attributes,
  listeners,
  className,
}: DragHandleProps) {
  return (
    <button
      type="button"
      className={cn(
        "cursor-grab active:cursor-grabbing touch-none p-1 hover:bg-muted rounded",
        className,
      )}
      {...attributes}
      {...(listeners || {})}
    >
      <GripVertical className="h-4 w-4 text-muted-foreground" />
    </button>
  );
}
