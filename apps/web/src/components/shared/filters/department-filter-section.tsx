"use client";

import { DepartmentIcon } from "@/components/shared/avatars/department-icon";
import { DepartmentIconsStack } from "@/components/shared/department-icons-stack";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useScope } from "@/hooks/use-auth-access";
import type { Department } from "@pin/contracts/entities";
import { ChevronsUpDown } from "lucide-react";
import { useMemo } from "react";
import { FilterSection } from "./filter-section";

interface DepartmentFilterSectionProps {
  departments: Department[];
  selectedIds: string[] | undefined;
  onChange: (departmentIds: string[] | undefined) => void;
  accessibleDepartmentIds?: string[];
}

export function DepartmentFilterSection({
  departments,
  selectedIds,
  onChange,
  accessibleDepartmentIds,
}: DepartmentFilterSectionProps) {
  const scope = useScope();

  const accessibleSet = useMemo(
    () => new Set(accessibleDepartmentIds ?? []),
    [accessibleDepartmentIds],
  );

  const myTeams = useMemo(
    () =>
      accessibleSet.size > 0
        ? departments.filter((d) => accessibleSet.has(d.id))
        : departments,
    [departments, accessibleSet],
  );

  const otherTeams = useMemo(
    () =>
      scope === "ALL" && accessibleSet.size > 0
        ? departments.filter((d) => !accessibleSet.has(d.id))
        : [],
    [departments, accessibleSet, scope],
  );

  const visibleDepartments = useMemo(
    () => [...myTeams, ...otherTeams],
    [myTeams, otherTeams],
  );

  const effectiveIds = useMemo(() => selectedIds ?? [], [selectedIds]);

  if (visibleDepartments.length === 0) return null;

  const displayedDepartments = visibleDepartments.filter((d) =>
    effectiveIds.includes(d.id),
  );

  const emitChange = (newIds: string[]) => {
    onChange(newIds.length === 0 ? undefined : newIds);
  };

  const handleToggle = (departmentId: string) => {
    const isSelected = effectiveIds.includes(departmentId);
    const newIds = isSelected
      ? effectiveIds.filter((id) => id !== departmentId)
      : [...effectiveIds, departmentId];
    emitChange(newIds);
  };

  const handleGroupToggle = (groupDepts: Department[]) => {
    const groupIds = groupDepts.map((d) => d.id);
    const allGroupSelected = groupIds.every((id) => effectiveIds.includes(id));
    const newIds = allGroupSelected
      ? effectiveIds.filter((id) => !groupIds.includes(id))
      : [...new Set([...effectiveIds, ...groupIds])];
    emitChange(newIds);
  };

  const allVisibleSelected =
    visibleDepartments.length > 0 &&
    visibleDepartments.every((d) => effectiveIds.includes(d.id));

  const handleSelectAllToggle = () => {
    if (allVisibleSelected) {
      emitChange([]);
    } else {
      emitChange(visibleDepartments.map((d) => d.id));
    }
  };

  const renderDeptRow = (dept: Department) => {
    const isSelected = effectiveIds.includes(dept.id);
    return (
      <button
        key={dept.id}
        type="button"
        onClick={() => handleToggle(dept.id)}
        className="w-full flex items-center gap-2 px-2 py-1.5 rounded hover:bg-muted transition-colors"
      >
        <Checkbox checked={isSelected} className="pointer-events-none" />
        <DepartmentIcon department={dept} containerSize={20} size={10} />
        <span className="text-sm truncate flex-1 text-left">{dept.name}</span>
      </button>
    );
  };

  const renderGroupHeader = (label: string, groupDepts: Department[]) => {
    const groupIds = groupDepts.map((d) => d.id);
    const allGroupSelected =
      groupIds.length > 0 && groupIds.every((id) => effectiveIds.includes(id));

    return (
      <button
        type="button"
        onClick={() => handleGroupToggle(groupDepts)}
        className="w-full flex items-center gap-2 px-2 py-1.5 rounded hover:bg-muted transition-colors"
      >
        <Checkbox checked={allGroupSelected} className="pointer-events-none" />
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
          {label}
        </span>
      </button>
    );
  };

  return (
    <FilterSection title="Teams">
      <Popover modal={false}>
        <PopoverTrigger asChild>
          <button
            type="button"
            className="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-muted transition-colors cursor-pointer"
          >
            {displayedDepartments.length > 0 ? (
              <DepartmentIconsStack
                departments={displayedDepartments}
                maxVisible={10}
              />
            ) : (
              <span className="text-sm text-muted-foreground">
                Select teams
              </span>
            )}
            <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-64 p-0" align="start" disablePortal>
          <div className="p-2 border-b">
            <button
              type="button"
              onClick={handleSelectAllToggle}
              className="w-full flex items-center gap-2 px-2 py-1.5 rounded hover:bg-muted transition-colors"
            >
              <Checkbox
                checked={allVisibleSelected}
                className="pointer-events-none"
              />
              <span className="text-sm font-medium">Select All</span>
            </button>
          </div>
          <div className="max-h-48 overflow-y-auto p-2 space-y-1">
            {otherTeams.length > 0 ? (
              <>
                {renderGroupHeader("My Teams", myTeams)}
                {myTeams.map(renderDeptRow)}
                <div className="border-t my-1" />
                {renderGroupHeader("Other Teams", otherTeams)}
                {otherTeams.map(renderDeptRow)}
              </>
            ) : (
              myTeams.map(renderDeptRow)
            )}
          </div>
        </PopoverContent>
      </Popover>
    </FilterSection>
  );
}
