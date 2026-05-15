"use client";

import { DepartmentIcon } from "@/components/shared/avatars/department-icon";
import { UserAvatar } from "@/components/shared/avatars/user-avatar";
import { DepartmentIconsStack } from "@/components/shared/department-icons-stack";
import { useDepartments } from "@/components/teams/hooks/use-departments";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useUsers } from "@/components/users/hooks/use-users";
import { useScope } from "@/hooks/use-auth-access";
import { useAuthStore } from "@/lib/stores/auth-store";
import { cn, getFullName } from "@/lib/utils";
import type { Department, User } from "@pin/contracts/entities";
import { ArrowLeft, Check, ChevronRight, Search } from "lucide-react";
import { useMemo, useState } from "react";

export interface AssigneeValue {
  user?: User;
  department?: Department;
  assignedToDepartment: Department;
}

interface AssigneeSelectorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  value: AssigneeValue | null;
  onSelect: (assignee: AssigneeValue) => void;
  title?: string;
  usersOnly?: boolean;
}

type AssigneeItem = (User | Department) & { isMe?: boolean };

interface Section {
  title: string;
  data: AssigneeItem[];
}

export function AssigneeSelectorDialog({
  open,
  onOpenChange,
  value,
  onSelect,
  title = "Select Assignee",
  usersOnly = false,
}: AssigneeSelectorDialogProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [step, setStep] = useState<"select-assignee" | "select-department">(
    "select-assignee",
  );
  const [selectedManager, setSelectedManager] = useState<User | null>(null);

  // Reset state when dialog closes
  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      setStep("select-assignee");
      setSelectedManager(null);
      setSearchQuery("");
    }
    onOpenChange(newOpen);
  };

  const currentUser = useAuthStore((state) => state.user);
  const scope = useScope();

  const { data: users = [], isLoading: loadingUsers } = useUsers();
  const { data: departments = [], isLoading: loadingDepartments } =
    useDepartments();

  const sections = useMemo(() => {
    if (!currentUser || loadingUsers || loadingDepartments) {
      return [];
    }

    const sections: Section[] = [];
    const currentUserRecord = users.find((e) => e.id === currentUser.id);

    if (!currentUserRecord) return [];

    const isNotActiveAssignee = (item: AssigneeItem) => {
      const isDept = !("departments" in item);
      if (isDept) {
        return item.id !== value?.department?.id || value?.user !== undefined;
      }
      return item.id !== value?.user?.id;
    };
    const isNotCurrentUser = (item: AssigneeItem) => item.id !== currentUser.id;

    const accessibleDeptIds =
      currentUserRecord.departments?.map((d) => d.id) ?? [];

    const meUser = { ...currentUserRecord, isMe: true };
    const isActiveMe = value?.user?.id === currentUser.id;
    sections.push({
      title: isActiveMe ? "Currently Selected" : "Me",
      data: [meUser],
    });

    if (value && value.user?.id !== currentUser.id) {
      const selectedAssignee =
        value.user || (usersOnly ? undefined : value.department);

      if (selectedAssignee) {
        sections.push({
          title: "Currently Selected",
          data: [selectedAssignee],
        });
      }
    }

    const myDepartments = departments
      .filter((dept) => accessibleDeptIds.includes(dept.id))
      .filter(isNotActiveAssignee);

    const myUsers = users
      .filter((u) =>
        u.departments?.some((d) => accessibleDeptIds.includes(d.id)),
      )
      .filter(isNotCurrentUser)
      .filter(isNotActiveAssignee);

    const myTeamData = usersOnly ? myUsers : [...myDepartments, ...myUsers];

    if (myTeamData.length > 0) {
      sections.push({
        title: "My Team(s)",
        data: myTeamData,
      });
    }

    const otherDepartments = departments
      .filter((dept) => !accessibleDeptIds.includes(dept.id))
      .filter(isNotActiveAssignee);

    // ALL scope: show other departments + their users
    // TEAMS scope: show other departments only (no individual users)
    const otherUsers =
      scope === "ALL"
        ? users
            .filter(
              (u) =>
                !u.departments?.some((d) => accessibleDeptIds.includes(d.id)),
            )
            .filter(isNotCurrentUser)
            .filter(isNotActiveAssignee)
        : [];

    const otherTeamData = usersOnly
      ? otherUsers
      : [...otherDepartments, ...otherUsers];
    if (otherTeamData.length > 0) {
      sections.push({
        title: "Other Teams",
        data: otherTeamData,
      });
    }

    return sections;
  }, [
    currentUser,
    users,
    departments,
    value,
    scope,
    usersOnly,
    loadingUsers,
    loadingDepartments,
  ]);

  // Filter sections based on search query
  const filteredSections = useMemo(() => {
    if (!searchQuery.trim()) {
      return sections;
    }

    const lowercaseQuery = searchQuery.toLowerCase();
    return sections
      .map((section) => ({
        ...section,
        data: section.data.filter((item) => {
          const isUserItem = "departments" in item;
          const name = isUserItem
            ? getFullName(item as User).toLowerCase()
            : (item as Department).name?.toLowerCase() || "";
          const deptNames = isUserItem
            ? (item as User).departments
                ?.map((d) => d.name.toLowerCase())
                .join(" ") || ""
            : "";
          return (
            name.includes(lowercaseQuery) || deptNames.includes(lowercaseQuery)
          );
        }),
      }))
      .filter((section) => section.data.length > 0);
  }, [searchQuery, sections]);

  const handleSelect = (item: AssigneeItem) => {
    const isUser = "departments" in item;

    if (!isUser) {
      onSelect({
        department: item as Department,
        assignedToDepartment: item as Department,
      });
      onOpenChange(false);
      setSearchQuery("");
    } else {
      const selectedUser = item as User;
      const hasMultipleDepartments =
        selectedUser.departments && selectedUser.departments.length > 1;

      if (hasMultipleDepartments && !usersOnly) {
        setSelectedManager(selectedUser);
        setStep("select-department");
        setSearchQuery("");
      } else {
        onSelect({
          user: selectedUser,
          assignedToDepartment: selectedUser.departments![0],
        });
        onOpenChange(false);
        setSearchQuery("");
      }
    }
  };

  const handleDepartmentSelect = (department: Department) => {
    if (!selectedManager) return;

    onSelect({
      user: selectedManager,
      assignedToDepartment: department,
    });
    onOpenChange(false);
  };

  const handleBack = () => {
    setStep("select-assignee");
    setSelectedManager(null);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-md p-0">
        <DialogHeader className="px-6 pt-6 pb-0">
          <div className="flex items-center gap-2">
            {step === "select-department" && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleBack}
                className="h-8 w-8 p-0"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
            )}
            <DialogTitle>
              {step === "select-assignee" ? title : "Select Department"}
            </DialogTitle>
          </div>
        </DialogHeader>

        {step === "select-assignee" ? (
          <>
            <div className="px-6 py-3">
              <div className="flex items-center border rounded-md px-3">
                <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
                <Input
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-10 border-0 focus-visible:ring-0"
                />
              </div>
            </div>

            <div className="h-100 overflow-y-auto">
              {filteredSections.map((section, sectionIndex) => (
                <div key={section.title}>
                  {sectionIndex > 0 && <Separator />}
                  <div className="px-6 py-2 bg-muted/50">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      {section.title}
                    </p>
                  </div>
                  {section.data.map((item) => {
                    const isUser = "departments" in item;
                    const userItem = item as User;
                    const department = item as Department;
                    const isActive = !isUser
                      ? value?.department?.id === item.id && !value?.user
                      : value?.user?.id === item.id;
                    const isMe = "isMe" in item && item.isMe;

                    return (
                      <button
                        key={item.id}
                        onClick={() => handleSelect(item)}
                        className={cn(
                          "w-full flex items-center gap-3 px-6 py-3 hover:bg-muted/50 transition-colors",
                          isActive && "bg-muted",
                        )}
                      >
                        {isUser ? (
                          <UserAvatar user={userItem} size={32} />
                        ) : (
                          <DepartmentIcon
                            department={department}
                            containerSize={32}
                            size={16}
                          />
                        )}

                        <div className="flex-1 min-w-0 text-left">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-medium truncate">
                              {isUser ? getFullName(userItem) : department.name}
                            </p>
                            {isMe && (
                              <Badge variant="secondary" className="text-xs">
                                Me
                              </Badge>
                            )}
                          </div>
                          {isUser && userItem.departments?.[0] && (
                            <DepartmentIconsStack
                              departments={userItem.departments}
                              size="sm"
                              className="mt-1"
                            />
                          )}
                        </div>

                        {isActive && (
                          <Check className="h-4 w-4 shrink-0 text-primary" />
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="overflow-y-auto max-h-125">
            <div className="px-6 py-2 bg-muted/50">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Assigning to
              </p>
            </div>
            <div className="px-6 py-3">
              <div className="flex items-center gap-2">
                <p className="text-sm font-medium">
                  {selectedManager ? getFullName(selectedManager) : ""}
                </p>
                {currentUser?.id === selectedManager?.id && (
                  <Badge variant="secondary" className="text-xs">
                    Me
                  </Badge>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                {selectedManager?.email}
              </p>
            </div>

            <Separator />

            <div className="px-6 py-2 bg-muted/50">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Select Department
              </p>
            </div>

            {selectedManager?.departments?.map((department) => (
              <button
                key={department.id}
                onClick={() => handleDepartmentSelect(department)}
                className="w-full flex items-center gap-3 px-6 py-3 hover:bg-muted/50 transition-colors"
              >
                <DepartmentIcon
                  department={department}
                  containerSize={32}
                  size={16}
                />
                <div className="flex-1 min-w-0 text-left">
                  <p className="text-sm font-medium truncate">
                    {department.name}
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
              </button>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
