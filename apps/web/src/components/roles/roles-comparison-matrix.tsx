"use client";

import { useSortableSensors } from "@/components/shared/sortable-list";
import { Badge } from "@/components/ui/badge";
import { PERMISSION_GROUPS } from "@/lib/constants/permissions";
import {
  closestCenter,
  DndContext,
  DragOverlay,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { restrictToHorizontalAxis } from "@dnd-kit/modifiers";
import {
  arrayMove,
  horizontalListSortingStrategy,
  SortableContext,
  useSortable,
} from "@dnd-kit/sortable";
import type { UserRole } from "@pin/contracts/entities";
import { Check, GripHorizontal, Lock } from "lucide-react";
import { Fragment, useMemo, useState } from "react";

const TOTAL_PERMISSIONS =
  PERMISSION_GROUPS.reduce((sum, g) => sum + g.permissions.length, 0) + 1;

function getRolePermissionCount(role: UserRole) {
  return role.permissions.length + (role.notifyDepartmentPins ? 1 : 0);
}

function getScopeLabel(scope: UserRole["scope"]) {
  switch (scope) {
    case "ALL":
      return "All Teams";
    case "OWN":
      return "Own Only";
    case "TEAMS":
      return "Assigned Teams";
  }
}

function getScopeBadgeClass(scope: UserRole["scope"]) {
  switch (scope) {
    case "ALL":
      return "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20";
    case "OWN":
      return "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20";
    case "TEAMS":
      return "bg-gray-500/10 text-gray-600 dark:text-gray-400 border-gray-500/20";
  }
}

function PermissionIndicator({
  role,
  granted,
}: {
  role: UserRole;
  granted: boolean;
}) {
  if (role.isLocked) {
    return <Lock className="h-3.5 w-3.5 text-muted-foreground/50 mx-auto" />;
  }
  if (granted) {
    return (
      <div className="inline-flex items-center justify-center w-5 h-5 rounded bg-foreground">
        <Check className="h-3 w-3 text-background" strokeWidth={3} />
      </div>
    );
  }
  return (
    <div className="inline-flex items-center justify-center w-5 h-5 rounded border border-border/60 bg-muted/30" />
  );
}

function ColumnOverlay({ role }: { role: UserRole }) {
  const permissionCount = getRolePermissionCount(role);
  const allPermissions = PERMISSION_GROUPS.flatMap((g) =>
    g.permissions.map((p) => ({
      key: p.key,
      label: p.label,
      group: g.label,
    })),
  );

  return (
    <div className="bg-card border border-border rounded-lg shadow-2xl w-36 overflow-hidden ring-1 ring-black/5 dark:ring-white/10">
      <div className="text-center px-3 py-2.5 border-b border-border bg-muted/40">
        <div className="flex items-center justify-center gap-1">
          {role.isLocked && <Lock className="h-3 w-3 text-muted-foreground" />}
          <span className="font-semibold text-xs text-foreground">
            {role.name}
          </span>
        </div>
        <div className="text-[10px] text-muted-foreground mt-px">
          {permissionCount}/{TOTAL_PERMISSIONS}
        </div>
      </div>
      <div className="text-center px-2 py-2 border-b border-border/60">
        <Badge
          variant="secondary"
          className={`text-[10px] px-1.5 py-0 leading-4 ${getScopeBadgeClass(role.scope)}`}
        >
          {getScopeLabel(role.scope)}
        </Badge>
      </div>
      <div className="flex items-center justify-center h-8 border-b border-border/30">
        <PermissionIndicator role={role} granted={role.notifyDepartmentPins} />
      </div>
      {allPermissions.map((perm, i) => (
        <div
          key={perm.key}
          className={`flex items-center justify-center h-8 ${
            i < allPermissions.length - 1 ? "border-b border-border/20" : ""
          }`}
        >
          <PermissionIndicator
            role={role}
            granted={role.permissions.includes(perm.key)}
          />
        </div>
      ))}
    </div>
  );
}

function SortableColumnHeader({
  role,
  permissionCount,
}: {
  role: UserRole;
  permissionCount: number;
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useSortable({
    id: role.id,
  });

  return (
    <th
      ref={setNodeRef}
      className={`text-center py-3 px-3 font-semibold min-w-32 transition-opacity ${
        isDragging ? "opacity-20" : ""
      }`}
    >
      <div className="group flex flex-col items-center gap-px">
        <button
          type="button"
          className="opacity-0 group-hover:opacity-100 cursor-grab active:cursor-grabbing touch-none p-0.5 -mb-0.5 rounded transition-opacity"
          {...attributes}
          {...listeners}
        >
          <GripHorizontal className="h-3 w-3 text-muted-foreground" />
        </button>
        <div className="flex items-center gap-1">
          {role.isLocked && <Lock className="h-3 w-3 text-muted-foreground" />}
          <span className="text-foreground text-[13px]">{role.name}</span>
        </div>
        <span className="text-[11px] text-muted-foreground font-normal tabular-nums">
          {permissionCount}/{TOTAL_PERMISSIONS}
        </span>
      </div>
    </th>
  );
}

interface RolesComparisonMatrixProps {
  roles: UserRole[];
}

export function RolesComparisonMatrix({ roles }: RolesComparisonMatrixProps) {
  const [columnOrder, setColumnOrder] = useState<string[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const sensors = useSortableSensors();

  const orderedRoles = useMemo(() => {
    if (columnOrder.length === 0) return roles;
    const roleMap = new Map(roles.map((r) => [r.id, r]));
    const ordered: UserRole[] = [];
    for (const id of columnOrder) {
      const role = roleMap.get(id);
      if (role) {
        ordered.push(role);
        roleMap.delete(id);
      }
    }
    for (const role of roleMap.values()) {
      ordered.push(role);
    }
    return ordered;
  }, [columnOrder, roles]);

  const activeRole = activeId
    ? orderedRoles.find((r) => r.id === activeId)
    : null;

  function handleDragStart(event: DragStartEvent) {
    setActiveId(String(event.active.id));
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const currentIds = orderedRoles.map((r) => r.id);
      const oldIndex = currentIds.indexOf(String(active.id));
      const newIndex = currentIds.indexOf(String(over.id));
      setColumnOrder(arrayMove(currentIds, oldIndex, newIndex));
    }
    setActiveId(null);
  }

  function handleDragCancel() {
    setActiveId(null);
  }

  const sortableIds = useMemo(
    () => orderedRoles.map((r) => r.id),
    [orderedRoles],
  );

  return (
    <div className="overflow-x-auto rounded-lg border bg-background">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        modifiers={[restrictToHorizontalAxis]}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
      >
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left py-3 px-4 font-medium text-muted-foreground min-w-52 sticky left-0 bg-background z-10">
                Permission
              </th>
              <SortableContext
                items={sortableIds}
                strategy={horizontalListSortingStrategy}
              >
                {orderedRoles.map((role) => (
                  <SortableColumnHeader
                    key={role.id}
                    role={role}
                    permissionCount={getRolePermissionCount(role)}
                  />
                ))}
              </SortableContext>
            </tr>
          </thead>
          <tbody>
            {/* Scope row */}
            <tr className="border-b border-border">
              <td className="py-2.5 px-4 sticky left-0 z-10 bg-background">
                <span className="font-medium text-foreground text-[13px]">
                  Scope
                </span>
              </td>
              {orderedRoles.map((role) => (
                <td key={role.id} className="text-center py-2.5 px-3">
                  <Badge
                    variant="secondary"
                    className={`text-[11px] px-2 py-px ${getScopeBadgeClass(role.scope)}`}
                  >
                    {getScopeLabel(role.scope)}
                  </Badge>
                </td>
              ))}
            </tr>

            {/* Notifications section */}
            <tr className="bg-muted">
              <td
                colSpan={orderedRoles.length + 1}
                className="pt-5 pb-1.5 px-4"
              >
                <span className="font-semibold text-foreground text-[13px]">
                  Notifications
                </span>
              </td>
            </tr>
            <tr className="border-b border-border/40">
              <td className="py-2.5 px-4 sticky left-0 z-10 bg-background">
                <span className="text-foreground text-[13px]">
                  Team Pin Notifications
                </span>
              </td>
              {orderedRoles.map((role) => (
                <td key={role.id} className="text-center py-2.5 px-3">
                  <PermissionIndicator
                    role={role}
                    granted={role.notifyDepartmentPins}
                  />
                </td>
              ))}
            </tr>

            {/* Permission groups */}
            {PERMISSION_GROUPS.map((group) => (
              <Fragment key={group.label}>
                <tr className="bg-muted">
                  <td
                    colSpan={orderedRoles.length + 1}
                    className="pt-5 pb-1.5 px-4"
                  >
                    <span className="font-semibold text-foreground text-[13px]">
                      {group.label}
                    </span>
                  </td>
                </tr>
                {group.permissions.map((perm) => (
                  <tr key={perm.key} className="border-b border-border/40">
                    <td className="py-2.5 px-4 sticky left-0 z-10 bg-background">
                      <span className="text-foreground text-[13px]">
                        {perm.label}
                      </span>
                    </td>
                    {orderedRoles.map((role) => (
                      <td key={role.id} className="text-center py-2.5 px-3">
                        <PermissionIndicator
                          role={role}
                          granted={role.permissions.includes(perm.key)}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </Fragment>
            ))}
          </tbody>
        </table>

        <DragOverlay dropAnimation={null}>
          {activeRole && <ColumnOverlay role={activeRole} />}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
