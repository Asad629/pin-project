"use client";

import { DepartmentIcon } from "@/components/shared/avatars/department-icon";
import { useDepartments } from "@/components/teams/hooks/use-departments";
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
import { Spinner } from "@/components/ui/spinner";
import type { Department } from "@pin/contracts/entities";
import { Check, Search, Users, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

type SingleProps = {
  multiple?: false;
  currentDepartmentId?: string | null;
  onSelect: (department: Department | null) => void;
};

type MultiProps = {
  multiple: true;
  selectedIds: string[];
  onSelect: (departments: Department[]) => void;
};

type DepartmentSelectorDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
} & (SingleProps | MultiProps);

export function DepartmentSelectorDialog(props: DepartmentSelectorDialogProps) {
  const { open, onOpenChange } = props;
  const isMulti = props.multiple === true;

  const selectionKey = isMulti
    ? props.selectedIds.join(",")
    : (props.currentDepartmentId ?? "");

  const initialIds = useMemo(() => {
    if (isMulti) return new Set(props.selectedIds);
    return new Set(
      props.currentDepartmentId ? [props.currentDepartmentId] : [],
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMulti, selectionKey]);

  const [searchTerm, setSearchTerm] = useState("");
  const [draftIds, setDraftIds] = useState<Set<string>>(initialIds);
  const { data: departments = [], isLoading } = useDepartments();

  useEffect(() => {
    if (open) {
      setDraftIds(initialIds);
    } else {
      setTimeout(() => setSearchTerm(""), 0);
    }
  }, [open, initialIds]);

  const filteredDepartments = useMemo(() => {
    if (!searchTerm) return departments;
    const query = searchTerm.toLowerCase();
    return departments.filter((dept) =>
      dept.name.toLowerCase().includes(query),
    );
  }, [departments, searchTerm]);

  const handleRowClick = (department: Department) => {
    if (isMulti) {
      setDraftIds((prev) => {
        const next = new Set(prev);
        if (next.has(department.id)) {
          next.delete(department.id);
        } else {
          next.add(department.id);
        }
        return next;
      });
      return;
    }

    props.onSelect(department);
    onOpenChange(false);
  };

  const handleDone = () => {
    if (!isMulti) return;
    const picked = departments.filter((d) => draftIds.has(d.id));
    props.onSelect(picked);
    onOpenChange(false);
  };

  const handleClear = () => {
    if (isMulti) {
      setDraftIds(new Set());
      return;
    }
    props.onSelect(null);
    onOpenChange(false);
  };

  const hasSelection = isMulti
    ? draftIds.size > 0
    : !!props.currentDepartmentId;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl p-0 max-h-[85vh] flex flex-col">
        <DialogHeader className="px-6 pt-6 pb-0">
          <DialogTitle>
            {isMulti ? "Select Departments" : "Select Department"}
          </DialogTitle>
          <DialogDescription>
            {isMulti
              ? "Equipment can be linked to any number of departments."
              : "Choose a department or clear to leave unassigned."}
          </DialogDescription>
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
          </div>
          {isMulti && draftIds.size > 0 && (
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>{draftIds.size} selected</span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleClear}
              >
                Clear all
              </Button>
            </div>
          )}
          {!isMulti && hasSelection && (
            <Button
              type="button"
              variant="outline"
              onClick={handleClear}
              className="w-full"
            >
              <X className="w-4 h-4 mr-2" />
              Clear Selection
            </Button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto px-6 pb-2">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Spinner className="h-6 w-6" />
            </div>
          ) : filteredDepartments.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Users className="h-12 w-12 text-muted-foreground/70 mb-3" />
              <p className="text-sm text-muted-foreground">
                {searchTerm
                  ? "No departments found"
                  : "No departments available"}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredDepartments.map((department) => {
                const isSelected = isMulti
                  ? draftIds.has(department.id)
                  : department.id === props.currentDepartmentId;
                return (
                  <button
                    key={department.id}
                    onClick={() => handleRowClick(department)}
                    className={`w-full text-left p-4 rounded-lg border-2 transition-all hover:shadow-md ${
                      isSelected
                        ? "border-blue-500 bg-blue-500/10"
                        : "border-border hover:border-border"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <DepartmentIcon
                        department={department}
                        containerSize={40}
                        size={20}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-foreground">
                          {department.name}
                        </p>
                      </div>
                      {isMulti && isSelected && (
                        <Check className="h-5 w-5 text-blue-500 shrink-0" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {isMulti && (
          <DialogFooter className="px-6 py-4 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="button" onClick={handleDone}>
              Done
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
