"use client";

import { DepartmentIcon } from "@/components/shared/avatars/department-icon";
import { UserAvatar } from "@/components/shared/avatars/user-avatar";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { useUsers } from "@/components/users/hooks/use-users";
import { getFullName } from "@/lib/utils";
import type { User } from "@pin/contracts/entities";
import { ChevronRight, Search } from "lucide-react";
import { useState } from "react";

interface FollowersDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  value: User[];
  onSave: (followers: User[]) => void | Promise<void>;
  disabledIds?: string[];
  isLoading?: boolean;
}

function FollowersDialogContent({
  value,
  onSave,
  disabledIds = [],
  isLoading = false,
  onCancel,
}: {
  value: User[];
  onSave: (followers: User[]) => void | Promise<void>;
  disabledIds?: string[];
  isLoading?: boolean;
  onCancel: () => void;
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [tempSelection, setTempSelection] = useState<User[]>(value);
  const { data: allUsers = [] } = useUsers();

  const handleSave = async () => {
    await onSave(tempSelection);
  };

  const handleToggle = (user: User) => {
    const isSelected = tempSelection.some((f) => f.id === user.id);
    if (isSelected) {
      setTempSelection(tempSelection.filter((f) => f.id !== user.id));
    } else {
      setTempSelection([...tempSelection, user]);
    }
  };

  const handleSelectAllDepartment = (departmentId: string) => {
    const departmentUsers = filteredUsersByDepartment[departmentId] || [];
    const selectableUsers = departmentUsers.filter(
      (emp) => !isDisabled(emp.id),
    );

    const allSelected = selectableUsers.every((emp) =>
      tempSelection.some((f) => f.id === emp.id),
    );

    if (allSelected) {
      // Deselect all
      const userIds = selectableUsers.map((emp) => emp.id);
      setTempSelection(tempSelection.filter((f) => !userIds.includes(f.id)));
    } else {
      // Select all
      const newSelections = selectableUsers.filter(
        (emp) => !tempSelection.some((f) => f.id === emp.id),
      );
      setTempSelection([...tempSelection, ...newSelections]);
    }
  };

  const isDisabled = (userId: string) => disabledIds.includes(userId);

  const filtered = allUsers.filter((emp) =>
    searchTerm
      ? getFullName(emp).toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.email.toLowerCase().includes(searchTerm.toLowerCase())
      : true,
  );

  const filteredUsersByDepartment = filtered.reduce(
    (acc, user) => {
      const userDepts = user.departments;
      if (!userDepts || userDepts.length === 0) {
        if (!acc["no-department"]) acc["no-department"] = [];
        acc["no-department"].push(user);
      } else {
        for (const dept of userDepts) {
          if (!acc[dept.id]) acc[dept.id] = [];
          if (!acc[dept.id].some((u) => u.id === user.id)) {
            acc[dept.id].push(user);
          }
        }
      }
      return acc;
    },
    {} as Record<string, User[]>,
  );

  const departments = Object.entries(filteredUsersByDepartment).map(
    ([deptId, users]) => {
      const dept =
        deptId !== "no-department"
          ? users[0]?.departments?.find((d) => d.id === deptId)
          : undefined;
      return {
        id: deptId,
        name: dept?.name || "No Department",
        department: dept,
        users: users,
      };
    },
  );

  return (
    <>
      <DialogHeader className="px-6 pt-6 pb-0">
        <DialogTitle>Select Followers</DialogTitle>
      </DialogHeader>

      <div className="px-6 py-3 shrink-0">
        <div className="flex items-center border rounded-md px-3">
          <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
          <Input
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="h-10 border-0 focus-visible:ring-0"
          />
        </div>
      </div>

      <div className="overflow-y-auto overflow-x-hidden px-6 min-h-0 flex-1">
        {departments.length === 0 ? (
          <div className="flex items-center justify-center py-8 text-muted-foreground">
            <p className="text-sm">No users found</p>
          </div>
        ) : (
          <div className="pb-6">
            {departments.map((dept, index) => {
              const selectableUsers = dept.users.filter(
                (emp) => !isDisabled(emp.id),
              );
              const allSelected = selectableUsers.every((emp) =>
                tempSelection.some((f) => f.id === emp.id),
              );

              return (
                <div key={dept.id}>
                  <Collapsible className="py-6">
                    <div className="flex items-center justify-between mb-3 sticky top-0 bg-surface py-2 z-10">
                      <CollapsibleTrigger className="flex items-center gap-2 flex-1 text-left cursor-pointer group">
                        <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform group-data-[state=open]:rotate-90" />
                        {dept.department && (
                          <DepartmentIcon
                            department={dept.department}
                            containerSize={24}
                            size={12}
                          />
                        )}
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                          {dept.name}
                        </p>
                        <span className="text-xs text-muted-foreground">
                          ({dept.users.length})
                        </span>
                      </CollapsibleTrigger>
                      {selectableUsers.length > 0 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="h-7 text-xs"
                          onClick={() => handleSelectAllDepartment(dept.id)}
                        >
                          {allSelected ? "Deselect All" : "Select All"}
                        </Button>
                      )}
                    </div>

                    <CollapsibleContent>
                      <div className="space-y-2">
                        {dept.users.map((user) => {
                          const isSelected = tempSelection.some(
                            (f) => f.id === user.id,
                          );
                          const disabled = isDisabled(user.id);

                          return (
                            <div
                              key={user.id}
                              className="flex items-center gap-3 p-2 rounded-md hover:bg-muted cursor-pointer"
                              onClick={() => !disabled && handleToggle(user)}
                            >
                              <Checkbox
                                checked={isSelected || disabled}
                                disabled={disabled}
                                onCheckedChange={() =>
                                  !disabled && handleToggle(user)
                                }
                              />
                              <UserAvatar user={user} size={32} />
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium truncate">
                                  {getFullName(user)}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </CollapsibleContent>
                  </Collapsible>
                  {index < departments.length - 1 && <Separator />}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="px-6 py-4 border-t shrink-0">
        <div className="flex justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button type="button" onClick={handleSave} disabled={isLoading}>
            {isLoading && <Spinner className="h-4 w-4 mr-2" />}
            Save
          </Button>
        </div>
      </div>
    </>
  );
}

export function FollowersDialog({
  open,
  onOpenChange,
  value,
  onSave,
  disabledIds = [],
  isLoading = false,
}: FollowersDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl p-0 max-h-[85vh] flex flex-col">
        <FollowersDialogContent
          key={open ? "open" : "closed"}
          value={value}
          onSave={onSave}
          disabledIds={disabledIds}
          isLoading={isLoading}
          onCancel={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
