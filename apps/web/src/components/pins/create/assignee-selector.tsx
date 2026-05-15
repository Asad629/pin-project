"use client";

import {
  AssigneeSelectorDialog,
  type AssigneeValue,
} from "@/components/shared/assignee-selector-dialog";
import { DepartmentIcon } from "@/components/shared/avatars/department-icon";
import { UserAvatar } from "@/components/shared/avatars/user-avatar";
import { DepartmentIconsStack } from "@/components/shared/department-icons-stack";
import { Label } from "@/components/ui/label";
import type { CreatePinFormData } from "@/lib/forms/pin";
import { cn, getFullName } from "@/lib/utils";
import { ChevronRight } from "lucide-react";
import { useState } from "react";

interface AssigneeSelectorProps {
  value: CreatePinFormData["assignee"];
  onChange: (assignee: CreatePinFormData["assignee"]) => void;
  error?: string;
}

export function AssigneeSelector({
  value,
  onChange,
  error,
}: AssigneeSelectorProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="space-y-2">
      <Label>
        Assignee <span className="text-destructive">*</span>
      </Label>

      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          "w-full flex items-center justify-between p-3 border border-input rounded-md dark:bg-input/30 hover:bg-muted/50 transition-colors",
          error && "border-destructive",
        )}
      >
        <div className="flex items-center gap-3">
          {value?.user ? (
            <>
              <UserAvatar user={value.user} size={32} />
              <div className="text-left">
                <p className="text-sm font-medium">{getFullName(value.user)}</p>
                {value.user.departments?.length > 0 && (
                  <DepartmentIconsStack
                    departments={value.user.departments}
                    size="sm"
                  />
                )}
              </div>
            </>
          ) : value?.department ? (
            <>
              <DepartmentIcon
                department={value.department}
                containerSize={32}
                size={16}
              />
              <div className="text-left">
                <p className="text-sm font-medium">{value.department.name}</p>
              </div>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">Select assignee</p>
          )}
        </div>
        <ChevronRight className="h-4 w-4 text-muted-foreground" />
      </button>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <AssigneeSelectorDialog
        open={open}
        onOpenChange={setOpen}
        value={value as AssigneeValue | null}
        onSelect={(assignee) =>
          onChange(assignee as CreatePinFormData["assignee"])
        }
      />
    </div>
  );
}
