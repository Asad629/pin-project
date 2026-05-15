"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { CreateChecklistItem } from "@/lib/forms/pin";
import {
  closestCenter,
  DndContext,
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Check, GripVertical, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

interface ChecklistEditorProps {
  items: CreateChecklistItem[];
  onChange: (items: CreateChecklistItem[]) => void;
}

interface SortableItemProps {
  item: CreateChecklistItem;
  isEditing: boolean;
  editValue: string;
  onEdit: (item: CreateChecklistItem) => void;
  onSave: () => void;
  onCancel: () => void;
  onRemove: (id: string) => void;
  onEditValueChange: (value: string) => void;
}

function SortableItem({
  item,
  isEditing,
  editValue,
  onEdit,
  onSave,
  onCancel,
  onRemove,
  onEditValueChange,
}: SortableItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-2 rounded-md border p-2 bg-surface"
    >
      {!isEditing && (
        <button
          type="button"
          className="cursor-grab active:cursor-grabbing touch-none p-1 hover:bg-muted rounded"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="h-4 w-4 text-muted-foreground" />
        </button>
      )}

      {isEditing ? (
        <>
          <Input
            type="text"
            value={editValue}
            onChange={(e) => onEditValueChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                onSave();
              } else if (e.key === "Escape") {
                onCancel();
              }
            }}
            autoFocus
            className="flex-1"
          />
          <Button type="button" size="sm" variant="ghost" onClick={onSave}>
            <Check className="h-4 w-4" />
          </Button>
          <Button type="button" size="sm" variant="ghost" onClick={onCancel}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </>
      ) : (
        <>
          <button
            type="button"
            onClick={() => onEdit(item)}
            className="flex-1 text-left text-sm hover:bg-muted rounded px-2 py-1"
          >
            {item.text}
          </button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => onRemove(item.id)}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </>
      )}
    </div>
  );
}

export function ChecklistEditor({ items, onChange }: ChecklistEditorProps) {
  const [inputValue, setInputValue] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = items.findIndex((item) => item.id === active.id);
      const newIndex = items.findIndex((item) => item.id === over.id);

      const reorderedItems = arrayMove(items, oldIndex, newIndex).map(
        (item, index) => ({
          ...item,
          position: index,
        }),
      );

      onChange(reorderedItems);
    }
  };

  const addItem = () => {
    if (!inputValue.trim()) return;

    const newItem: CreateChecklistItem = {
      id: crypto.randomUUID(),
      text: inputValue.trim(),
      position: items.length,
    };

    onChange([...items, newItem]);
    setInputValue("");
  };

  const removeItem = (id: string) => {
    const updatedItems = items
      .filter((item) => item.id !== id)
      .map((item, index) => ({ ...item, position: index }));
    onChange(updatedItems);
  };

  const startEditing = (item: CreateChecklistItem) => {
    setEditingId(item.id);
    setEditValue(item.text);
  };

  const saveEdit = () => {
    if (!editValue.trim() || !editingId) return;

    const updatedItems = items.map((item) =>
      item.id === editingId ? { ...item, text: editValue.trim() } : item,
    );
    onChange(updatedItems);
    setEditingId(null);
    setEditValue("");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditValue("");
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <Input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addItem();
            }
          }}
          placeholder="Add checklist item..."
        />
        <Button type="button" onClick={addItem} size="sm">
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      {items.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {items.length} {items.length === 1 ? "item" : "items"}
            </p>
          </div>

          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={items.map((item) => item.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-2">
                {items.map((item) => (
                  <SortableItem
                    key={item.id}
                    item={item}
                    isEditing={editingId === item.id}
                    editValue={editValue}
                    onEdit={startEditing}
                    onSave={saveEdit}
                    onCancel={cancelEdit}
                    onRemove={removeItem}
                    onEditValueChange={setEditValue}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        </div>
      )}
    </div>
  );
}
