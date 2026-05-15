"use client";

import { UserAvatar } from "@/components/shared/avatars/user-avatar";
import {
  createDragEndHandler,
  DragHandle,
  useSortableSensors,
} from "@/components/shared/sortable-list";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { cn, formatDateAtTime, getFullName } from "@/lib/utils";
import { closestCenter, DndContext } from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { ChecklistItem, Pin } from "@pin/contracts/entities";
import { Check, Loader2, Plus, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useChecklist } from "../../hooks/use-checklist";
import { usePinDetails } from "../../hooks/use-pin-details";
import {
  useUpdateScopeDialog,
  type UpdateScope,
} from "../../hooks/use-update-scope-dialog";
import { UpdateScopeDialog } from "../dialogs/update-scope-dialog";
import { DetailSection } from "./detail-section";

interface ChecklistSectionProps {
  pin: Pin;
  items: ChecklistItem[];
}

interface SortableItemProps {
  item: ChecklistItem;
  onRemove: (id: string) => void;
  onTextChange: (id: string, text: string) => void;
}

function SortableItem({ item, onRemove, onTextChange }: SortableItemProps) {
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
      <DragHandle attributes={attributes} listeners={listeners} />

      <Input
        type="text"
        value={item.text}
        onChange={(e) => onTextChange(item.id, e.target.value)}
        className="flex-1 h-8 text-sm"
        onKeyDown={(e) => {
          if (e.key !== "Enter") {
            e.stopPropagation();
          }
        }}
      />

      <Button
        type="button"
        size="sm"
        variant="ghost"
        onClick={() => onRemove(item.id)}
      >
        <Trash2 className="h-4 w-4 text-destructive" />
      </Button>
    </div>
  );
}

export function ChecklistSection({ pin, items }: ChecklistSectionProps) {
  const pinId = pin.id;
  const [isEditing, setIsEditing] = useState(false);
  const [localItems, setLocalItems] = useState<ChecklistItem[]>(items);
  const [inputValue, setInputValue] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [loadingItemId, setLoadingItemId] = useState<string | null>(null);
  const [itemsToCreate, setItemsToCreate] = useState<
    Array<{ text: string; position: number }>
  >([]);
  const [itemsToDelete, setItemsToDelete] = useState<string[]>([]);
  const [itemsToUpdate, setItemsToUpdate] = useState<
    Array<{ id: string; text: string }>
  >([]);
  const { updateChecklistItem, bulkUpdateChecklist } = useChecklist(pinId);
  const { updatePin } = usePinDetails(pinId);
  const updateScopeDialog = useUpdateScopeDialog({ pin });

  const sensors = useSortableSensors();
  const handleDragEnd = createDragEndHandler(localItems, setLocalItems);

  const handleAddItem = () => {
    if (!inputValue.trim()) return;

    const tempId = `temp-${Date.now()}`;
    const newItem: ChecklistItem = {
      id: tempId,
      pinId,
      text: inputValue.trim(),
      position: localItems.length,
      done: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setLocalItems([...localItems, newItem]);
    setItemsToCreate([
      ...itemsToCreate,
      { text: inputValue.trim(), position: localItems.length },
    ]);
    setInputValue("");
  };

  const handleRemoveItem = (id: string) => {
    setLocalItems(localItems.filter((item) => item.id !== id));

    if (id.startsWith("temp-")) {
      const itemIndex = localItems.findIndex((item) => item.id === id);
      setItemsToCreate(
        itemsToCreate.filter((_, i) => i !== itemIndex - items.length),
      );
    } else {
      setItemsToDelete([...itemsToDelete, id]);
      setItemsToUpdate(itemsToUpdate.filter((item) => item.id !== id));
    }
  };

  const handleTextChange = (id: string, text: string) => {
    setLocalItems(
      localItems.map((item) => (item.id === id ? { ...item, text } : item)),
    );

    if (id.startsWith("temp-")) {
      const itemIndex = localItems.findIndex((item) => item.id === id);
      if (itemIndex !== -1) {
        const createIndex = itemIndex - items.length;
        if (createIndex >= 0 && createIndex < itemsToCreate.length) {
          setItemsToCreate(
            itemsToCreate.map((item, i) =>
              i === createIndex ? { ...item, text } : item,
            ),
          );
        }
      }
    } else {
      const existingUpdate = itemsToUpdate.find((item) => item.id === id);
      if (existingUpdate) {
        setItemsToUpdate(
          itemsToUpdate.map((item) =>
            item.id === id ? { ...item, text } : item,
          ),
        );
      } else {
        setItemsToUpdate([...itemsToUpdate, { id, text }]);
      }
    }
  };

  const performSave = async (scope?: UpdateScope) => {
    setIsSaving(true);
    try {
      const toCreate = itemsToCreate.map((item) => ({
        text: item.text,
        position: item.position,
      }));

      const toUpdate: { id: string; text?: string; position?: number }[] = [];

      for (const item of itemsToUpdate) {
        toUpdate.push({ id: item.id, text: item.text });
      }

      const existingItems = localItems.filter(
        (item) => !item.id.startsWith("temp-"),
      );
      for (const item of existingItems) {
        const newPosition = localItems.indexOf(item);
        const originalItem = items.find((i) => i.id === item.id);
        if (originalItem && originalItem.position !== newPosition) {
          const existing = toUpdate.find((u) => u.id === item.id);
          if (existing) {
            existing.position = newPosition;
          } else {
            toUpdate.push({ id: item.id, position: newPosition });
          }
        }
      }

      await bulkUpdateChecklist({
        create: toCreate.length > 0 ? toCreate : undefined,
        update: toUpdate.length > 0 ? toUpdate : undefined,
        delete: itemsToDelete.length > 0 ? itemsToDelete : undefined,
      });

      if (scope === "this_and_future") {
        await updatePin({
          pinId,
          updateObject: {
            checklistItems: localItems.map((item) => item.text),
            updateScope: scope,
          },
        });
      }

      setItemsToCreate([]);
      setItemsToDelete([]);
      setItemsToUpdate([]);
      setIsEditing(false);
    } catch (error) {
      console.error("Failed to save checklist changes:", error);
      setLocalItems(items);
      setItemsToCreate([]);
      setItemsToDelete([]);
      setItemsToUpdate([]);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSave = () => {
    updateScopeDialog.executeWithScope(
      (scope) => performSave(scope),
      () => hasChanges,
    );
  };

  const handleCancelEdit = () => {
    setLocalItems(items);
    setItemsToCreate([]);
    setItemsToDelete([]);
    setItemsToUpdate([]);
    setInputValue("");
    setIsEditing(false);
  };

  const handleToggleCheckbox = async (item: ChecklistItem) => {
    if (loadingItemId === item.id) return;

    setLoadingItemId(item.id);
    try {
      await updateChecklistItem({
        id: item.id,
        data: { done: !item.done },
      });
    } catch (error) {
      console.error("Failed to toggle checklist item:", error);
    } finally {
      setLoadingItemId(null);
    }
  };

  useEffect(() => {
    if (!isEditing) {
      setLocalItems(items);
    }
  }, [items, isEditing]);

  const completedCount = items.filter((item) => item.done).length;
  const hasChanges =
    itemsToCreate.length > 0 ||
    itemsToDelete.length > 0 ||
    itemsToUpdate.length > 0 ||
    JSON.stringify(
      localItems.map((i) => ({ id: i.id, position: localItems.indexOf(i) })),
    ) !==
      JSON.stringify(items.map((i) => ({ id: i.id, position: i.position })));

  const actionButtons = isEditing ? (
    <div className="flex items-center gap-2">
      <Button
        size="sm"
        variant="ghost"
        onClick={handleCancelEdit}
        disabled={isSaving}
      >
        <X className="h-4 w-4 mr-1" />
        Cancel
      </Button>
      <Button
        size="sm"
        variant="ghost"
        onClick={handleSave}
        disabled={isSaving || !hasChanges}
      >
        {isSaving ? (
          <>
            <Loader2 className="h-4 w-4 mr-1 animate-spin" />
            Saving...
          </>
        ) : (
          <>
            <Check className="h-4 w-4 mr-1" />
            Done
          </>
        )}
      </Button>
    </div>
  ) : (
    <Button size="sm" variant="ghost" onClick={() => setIsEditing(true)}>
      Edit
    </Button>
  );

  const title = !isEditing ? (
    <div className="flex items-center gap-2">
      <span>Checklist</span>
      {items.length > 0 && (
        <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-muted text-xs">
          {completedCount}/{items.length}
        </span>
      )}
    </div>
  ) : (
    "Checklist"
  );

  return (
    <>
      <DetailSection title={title} action={actionButtons}>
        {isEditing ? (
          <div className="space-y-3">
            {localItems.length > 0 && (
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={localItems.map((item) => item.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="space-y-2">
                    {localItems.map((item) => (
                      <SortableItem
                        key={item.id}
                        item={item}
                        onRemove={handleRemoveItem}
                        onTextChange={handleTextChange}
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
            )}

            <div className="flex gap-2">
              <Input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddItem();
                  }
                }}
                placeholder="Add checklist item..."
              />
              <Button
                type="button"
                onClick={handleAddItem}
                size="sm"
                disabled={!inputValue.trim()}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ) : items.length > 0 ? (
          <div className="space-y-2">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex items-start gap-3 hover:bg-muted/50 rounded-lg p-2 transition-colors"
              >
                {loadingItemId === item.id ? (
                  <div className="w-4 h-4 mt-0.5 flex items-center justify-center">
                    <Spinner className="h-4 w-4" />
                  </div>
                ) : (
                  <div className="mt-0.5">
                    <Checkbox
                      checked={item.done}
                      onCheckedChange={() => handleToggleCheckbox(item)}
                    />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <span
                    className={cn(
                      "text-sm",
                      item.done
                        ? "text-muted-foreground/70 line-through"
                        : "text-foreground",
                    )}
                  >
                    {item.text}
                  </span>
                  {item.done && item.modifier && (
                    <div className="flex items-center gap-1.5 mt-1">
                      <UserAvatar user={item.modifier} size={16} />
                      <span className="text-[11px] text-muted-foreground/70">
                        {getFullName(item.modifier)}
                      </span>
                      <span className="text-[11px] text-muted-foreground/70">
                        ·
                      </span>
                      <span className="text-[11px] text-muted-foreground/70">
                        {formatDateAtTime(item.updatedAt)}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            No checklist items yet
          </p>
        )}
      </DetailSection>

      <UpdateScopeDialog
        open={updateScopeDialog.isOpen}
        onOpenChange={(open) => {
          if (!open) updateScopeDialog.handleCancel();
        }}
        onConfirm={updateScopeDialog.handleConfirm}
        instanceDate={updateScopeDialog.dueDateTime}
      />
    </>
  );
}
