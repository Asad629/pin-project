"use client";

import {
  createDragEndHandler,
  DragHandle,
  useSortableSensors,
} from "@/components/shared/sortable-list";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { closestCenter, DndContext } from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { FormField } from "@pin/contracts/entities";
import { Loader2, Plus, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useFormFields, type UpdateScope } from "../../hooks/use-form-fields";
import { UpdateScopeDialog } from "../dialogs/update-scope-dialog";
import { DetailSection } from "./detail-section";

interface FormSectionProps {
  pinId: string;
  formFields: FormField[];
  readonly?: boolean;
  isRecurringPin?: boolean;
  isParentPin?: boolean;
  dueDateTime?: string | null;
}

interface LocalFormField {
  id: string;
  name: string;
  required: boolean;
  position: number;
  isNew?: boolean;
}

interface SortableFieldItemProps {
  field: LocalFormField;
  onRemove: (id: string) => void;
  onUpdate: (id: string, data: Partial<LocalFormField>) => void;
}

function SortableFieldItem({
  field,
  onRemove,
  onUpdate,
}: SortableFieldItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: field.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-2 rounded-md border p-3 bg-surface"
    >
      <DragHandle attributes={attributes} listeners={listeners} />

      <Input
        value={field.name}
        onChange={(e) => onUpdate(field.id, { name: e.target.value })}
        placeholder="Field name..."
        className="flex-1"
      />

      <div className="flex items-center gap-2">
        <Checkbox
          id={`required-${field.id}`}
          checked={field.required}
          onCheckedChange={(checked) =>
            onUpdate(field.id, { required: checked as boolean })
          }
        />
        <label
          htmlFor={`required-${field.id}`}
          className="text-xs text-muted-foreground cursor-pointer whitespace-nowrap"
        >
          Required
        </label>
      </div>

      <Button
        type="button"
        size="sm"
        variant="ghost"
        onClick={() => onRemove(field.id)}
        className="h-8 w-8 p-0"
      >
        <X className="h-4 w-4 text-red-600" />
      </Button>
    </div>
  );
}

export function FormSection({
  pinId,
  formFields = [],
  readonly = false,
  isRecurringPin = false,
  isParentPin = false,
  dueDateTime,
}: FormSectionProps) {
  const [isConfiguring, setIsConfiguring] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formValues, setFormValues] = useState<Record<string, string>>({});
  const [localFields, setLocalFields] = useState<LocalFormField[]>([]);
  const [fieldsToDelete, setFieldsToDelete] = useState<string[]>([]);
  const [showScopeDialog, setShowScopeDialog] = useState(false);

  const {
    saveFormFieldValues,
    batchUpdateFormFields,
    isSavingValues,
    isBatchUpdating,
  } = useFormFields(pinId);

  const sensors = useSortableSensors();

  const hasFilledData = formFields.some((field) => field.value?.value);

  // Derive the serialized field IDs to detect meaningful changes
  const formFieldsKey = useMemo(
    () => formFields.map((f) => `${f.id}:${f.value?.value || ""}`).join("|"),
    [formFields],
  );

  // Sync formValues and reset editing state when formFields change
  useEffect(() => {
    const initialValues: Record<string, string> = {};
    formFields.forEach((field) => {
      initialValues[field.id] = field.value?.value || "";
    });
    setFormValues(initialValues);
    setIsEditing(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formFieldsKey]);

  // Sync localFields from formFields when not configuring
  useEffect(() => {
    if (!isConfiguring) {
      const mapped = formFields.map((field, index) => ({
        id: field.id,
        name: field.name,
        required: field.required,
        position: index,
        isNew: false,
      }));
      setLocalFields(mapped);
      setFieldsToDelete([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formFieldsKey, isConfiguring]);

  const handleSaveValues = async () => {
    const missingRequired = formFields.filter(
      (field) => field.required && !formValues[field.id]?.trim(),
    );

    if (missingRequired.length > 0) {
      alert("Please fill in all required fields");
      return;
    }

    try {
      const values = formFields.map((field) => ({
        formFieldId: field.id,
        value: formValues[field.id]?.trim() || "",
      }));

      await saveFormFieldValues(values);
      setIsEditing(false);
    } catch (error) {
      console.error("Failed to save form values:", error);
      alert("Failed to save form data");
    }
  };

  // Check if there are structural changes to the form
  const hasStructuralChanges = (): boolean => {
    const validFields = localFields.filter((f) => f.name.trim().length > 0);

    // If starting from empty and adding fields, it's a structural change
    if (formFields.length === 0 && validFields.length > 0) return true;

    // If number of fields changed
    if (validFields.length !== formFields.length) return true;

    // Check if any field name or required status changed
    for (const field of validFields) {
      const original = formFields.find((f) => f.id === field.id);
      if (!original) {
        // New field added
        return true;
      }
      if (
        original.name !== field.name.trim() ||
        original.required !== field.required
      ) {
        return true;
      }
    }

    // Check if any field was removed
    for (const original of formFields) {
      const exists = validFields.find((f) => f.id === original.id);
      if (!exists) {
        return true;
      }
    }

    return false;
  };

  const performSave = async (updateScope?: UpdateScope) => {
    const missingNames = localFields.filter((field) => !field.name.trim());
    if (missingNames.length > 0) {
      alert("All fields must have a name");
      return;
    }

    try {
      const fields = localFields.map((field, index) => ({
        ...(field.isNew ? {} : { id: field.id }),
        name: field.name,
        position: index,
        required: field.required,
      }));

      await batchUpdateFormFields({ fields, updateScope });
      setIsConfiguring(false);
    } catch (error) {
      console.error("Failed to save configuration:", error);
      alert("Failed to save form configuration");
    }
  };

  const handleSaveConfiguration = async () => {
    // Parent pins: always apply to this and all future instances (no dialog needed)
    if (isParentPin && hasStructuralChanges()) {
      await performSave("this_and_future");
      return;
    }

    // Child recurring pins: show the scope dialog if there are structural changes
    if (isRecurringPin && dueDateTime && hasStructuralChanges()) {
      setShowScopeDialog(true);
      return;
    }

    // Non-recurring pin, no dueDateTime, or no structural changes - save directly
    await performSave();
  };

  const handleScopeConfirm = async (scope: UpdateScope) => {
    await performSave(scope);
  };

  const handleDragEnd = createDragEndHandler(localFields, setLocalFields);

  const handleAddField = () => {
    const newField: LocalFormField = {
      id: `temp-${Date.now()}`,
      name: "",
      required: false,
      position: localFields.length,
      isNew: true,
    };
    setLocalFields([...localFields, newField]);
  };

  const handleRemoveField = (id: string) => {
    setLocalFields(localFields.filter((field) => field.id !== id));
    if (!id.startsWith("temp-")) {
      setFieldsToDelete([...fieldsToDelete, id]);
    }
  };

  const handleUpdateField = (id: string, data: Partial<LocalFormField>) => {
    setLocalFields(
      localFields.map((field) =>
        field.id === id ? { ...field, ...data } : field,
      ),
    );
  };

  const allRequiredFilled = formFields
    .filter((field) => field.required)
    .every((field) => formValues[field.id]?.trim());

  const hasAnyValue = Object.values(formValues).some((v) => v?.trim());
  const canSubmit = allRequiredFilled && (hasAnyValue || hasFilledData);

  if (formFields.length === 0 && readonly) {
    return null;
  }

  const getActionButton = () => {
    if (readonly) return null;

    if (isConfiguring) {
      return (
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setIsConfiguring(false)}
            disabled={isBatchUpdating}
          >
            Cancel
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={handleSaveConfiguration}
            disabled={isBatchUpdating}
          >
            {isBatchUpdating ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving
              </>
            ) : (
              "Done"
            )}
          </Button>
        </div>
      );
    }

    if (formFields.length === 0) {
      return (
        <Button
          size="sm"
          variant="ghost"
          onClick={() => setIsConfiguring(true)}
        >
          Edit
        </Button>
      );
    }

    if (hasFilledData && !isEditing) {
      return (
        <Button size="sm" variant="ghost" onClick={() => setIsEditing(true)}>
          Edit
        </Button>
      );
    }

    if (isEditing || !hasFilledData) {
      return (
        <Button
          size="sm"
          variant="ghost"
          onClick={handleSaveValues}
          disabled={isSavingValues || !canSubmit}
        >
          {isSavingValues ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving
            </>
          ) : (
            "Done"
          )}
        </Button>
      );
    }

    return null;
  };

  const renderContent = () => {
    if (isConfiguring) {
      return (
        <div className="space-y-3">
          {localFields.length > 0 && (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={localFields.map((field) => field.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="space-y-2">
                  {localFields.map((field) => (
                    <SortableFieldItem
                      key={field.id}
                      field={field}
                      onRemove={handleRemoveField}
                      onUpdate={handleUpdateField}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          )}

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleAddField}
            className="w-full"
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Field
          </Button>
        </div>
      );
    }

    if (formFields.length === 0) {
      return (
        <p className="text-sm text-muted-foreground">No form configured yet</p>
      );
    }

    if (hasFilledData && !isEditing) {
      return (
        <div className="space-y-3">
          {formFields.map((field) => (
            <div
              key={field.id}
              className="bg-muted/50 rounded-lg p-3 space-y-1"
            >
              <p className="text-xs text-muted-foreground font-medium">
                {field.name}
              </p>
              <p
                className={cn(
                  "text-sm leading-5",
                  field.value?.value
                    ? "text-foreground"
                    : "text-muted-foreground italic",
                )}
              >
                {field.value?.value || "Not Provided"}
              </p>
            </div>
          ))}
        </div>
      );
    }

    return (
      <div className="space-y-3">
        {formFields.map((field) => (
          <div key={field.id} className="space-y-1.5">
            <div className="flex items-center gap-0.5">
              <label
                htmlFor={field.id}
                className="text-xs text-foreground font-medium"
              >
                {field.name}
              </label>
              {field.required && (
                <span className="text-sm text-red-600 font-semibold">*</span>
              )}
            </div>
            <Input
              id={field.id}
              value={formValues[field.id] || ""}
              onChange={(e) =>
                setFormValues((prev) => ({
                  ...prev,
                  [field.id]: e.target.value,
                }))
              }
              placeholder="Enter value..."
              disabled={isSavingValues}
            />
          </div>
        ))}
        {isEditing && (
          <button
            onClick={() => setIsConfiguring(true)}
            className="text-xs text-blue-600 hover:text-blue-700 mt-1"
          >
            Configure form fields
          </button>
        )}
      </div>
    );
  };

  return (
    <>
      <DetailSection
        title="Form"
        count={formFields.length}
        action={getActionButton()}
      >
        {renderContent()}
      </DetailSection>

      <UpdateScopeDialog
        open={showScopeDialog}
        onOpenChange={setShowScopeDialog}
        onConfirm={handleScopeConfirm}
        instanceDate={dueDateTime}
      />
    </>
  );
}
