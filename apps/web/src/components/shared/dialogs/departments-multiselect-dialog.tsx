"use client";

import { DepartmentIcon } from "@/components/shared/avatars/department-icon";
import { useDepartments } from "@/components/teams/hooks/use-departments";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import type { Department } from "@pin/contracts/entities";
import { Search, X } from "lucide-react";
import { useMemo, useState } from "react";

interface DepartmentsMultiselectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialDepartmentIds?: string[];
  disabledDepartmentIds?: string[];
  onConfirm: (departmentIds: string[]) => void | Promise<void>;
  isSubmitting?: boolean;
  title?: string;
  description?: string;
  confirmLabel?: string;
}

export function DepartmentsMultiselectDialog(
  props: DepartmentsMultiselectDialogProps,
) {
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      {props.open && <DepartmentsMultiselectDialogContent {...props} />}
    </Dialog>
  );
}

function DepartmentsMultiselectDialogContent({
  onOpenChange,
  initialDepartmentIds = [],
  disabledDepartmentIds = [],
  onConfirm,
  isSubmitting = false,
  title = "Select Departments",
  description = "Choose one or more departments.",
  confirmLabel = "Save",
}: DepartmentsMultiselectDialogProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(initialDepartmentIds),
  );
  const disabledSet = useMemo(
    () => new Set(disabledDepartmentIds),
    [disabledDepartmentIds],
  );

  const { data: departments = [], isLoading } = useDepartments();

  const filteredDepartments = useMemo(() => {
    if (!searchTerm.trim()) return departments;
    const query = searchTerm.toLowerCase();
    return departments.filter((department) =>
      department.name.toLowerCase().includes(query),
    );
  }, [departments, searchTerm]);

  const selectedDepartments: Department[] = useMemo(() => {
    return departments
      .filter((department) => selected.has(department.id))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [departments, selected]);

  const toggle = (id: string) => {
    if (disabledSet.has(id)) return;
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const removeSelected = (id: string) => {
    if (disabledSet.has(id)) return;
    setSelected((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const handleConfirm = async () => {
    await onConfirm(Array.from(selected));
  };

  return (
    <DialogContent className="max-w-2xl p-0 max-h-[85vh] flex flex-col">
      <DialogHeader className="px-6 pt-6 pb-0">
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>

      <div className="px-6 py-3 shrink-0 space-y-2">
        <div className="flex items-center border rounded-md px-3">
          <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
          <Input
            placeholder="Search departments..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="border-0 focus-visible:ring-0 px-0"
            autoFocus
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm("")}
              className="ml-2 p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="text-xs text-muted-foreground">
          {selected.size} selected
          {filteredDepartments.length > 0
            ? ` · ${filteredDepartments.length} shown`
            : ""}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 pb-2">
        {selectedDepartments.length > 0 && (
          <div className="mb-4">
            <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground px-3 py-1.5">
              Selected ({selectedDepartments.length})
            </div>
            <div className="space-y-1">
              {selectedDepartments.map((department) => (
                <div
                  key={`selected-${department.id}`}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-md bg-blue-500/10"
                >
                  <Checkbox
                    checked
                    disabled={disabledSet.has(department.id)}
                    onCheckedChange={() => removeSelected(department.id)}
                  />
                  <DepartmentIcon department={department} />
                  <div className="flex-1 min-w-0">
                    <span className="text-sm font-medium text-foreground block truncate">
                      {department.name}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeSelected(department.id)}
                    disabled={disabledSet.has(department.id)}
                    className="p-1 rounded hover:bg-blue-500/20 text-muted-foreground hover:text-foreground transition-colors"
                    aria-label={`Remove ${department.name}`}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <div className="border-t mt-3" />
          </div>
        )}

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Spinner className="h-6 w-6" />
          </div>
        ) : filteredDepartments.length === 0 ? (
          <div className="py-12 text-center text-sm text-muted-foreground">
            {searchTerm ? "No departments found" : "No departments available"}
          </div>
        ) : (
          <div className="space-y-1">
            {filteredDepartments.map((department) => {
              const isChecked = selected.has(department.id);
              const isDisabled = disabledSet.has(department.id);

              return (
                <label
                  key={department.id}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-md transition-colors ${
                    isChecked ? "bg-blue-500/10" : "hover:bg-muted/50"
                  } ${isDisabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}
                >
                  <Checkbox
                    checked={isChecked}
                    disabled={isDisabled}
                    onCheckedChange={() => toggle(department.id)}
                  />
                  <DepartmentIcon department={department} />
                  <div className="flex-1 min-w-0">
                    <span className="text-sm font-medium text-foreground block truncate">
                      {department.name}
                    </span>
                  </div>
                </label>
              );
            })}
          </div>
        )}
      </div>

      <DialogFooter className="px-6 py-4 border-t">
        <Button
          type="button"
          variant="outline"
          onClick={() => onOpenChange(false)}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button type="button" onClick={handleConfirm} disabled={isSubmitting}>
          {isSubmitting ? <Spinner className="h-4 w-4" /> : confirmLabel}
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}
