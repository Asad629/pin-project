"use client";

import { DepartmentIcon } from "@/components/shared/avatars/department-icon";
import { DepartmentIconsStack } from "@/components/shared/department-icons-stack";
import { DataTableColumnHeader } from "@/components/shared/tables/data-table-column-header";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { EQUIPMENT_CONDITION_COLORS } from "@/lib/constants/equipment";
import { getLevelName } from "@/lib/levels";
import type { Equipment } from "@pin/contracts/entities";
import { type ColumnDef } from "@tanstack/react-table";
import { MapPin } from "lucide-react";
import { useMemo } from "react";

interface UseEquipmentTableColumnsOptions {
  showLocation?: boolean;
}

export function useEquipmentTableColumns(
  options: UseEquipmentTableColumnsOptions = {},
): ColumnDef<Equipment>[] {
  const { showLocation = true } = options;

  return useMemo<ColumnDef<Equipment>[]>(
    () => [
      {
        accessorKey: "name",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Name" />
        ),
        size: 250,
        minSize: 250,
        maxSize: 250,
        cell: ({ row }) => (
          <span className="font-medium">{row.original.name}</span>
        ),
      },
      {
        accessorKey: "equipmentType",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Type" />
        ),
        cell: ({ row }) => {
          const type = row.original.equipmentType;
          if (!type) return <span className="text-muted-foreground/70">—</span>;
          return <span className="text-sm">{type.name}</span>;
        },
      },
      {
        accessorKey: "condition",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Condition" />
        ),
        cell: ({ row }) => {
          const condition = row.original.condition;
          return (
            <Badge
              variant="outline"
              className={`${
                EQUIPMENT_CONDITION_COLORS[condition] || ""
              } rounded-md px-2 py-1 text-xs font-semibold`}
            >
              {condition.replace("_", " ")}
            </Badge>
          );
        },
      },
      ...(showLocation
        ? [
            {
              accessorKey: "location",
              header: ({
                column,
              }: {
                column: import("@tanstack/react-table").Column<Equipment>;
              }) => <DataTableColumnHeader column={column} title="Location" />,
              cell: ({
                row,
              }: {
                row: import("@tanstack/react-table").Row<Equipment>;
              }) => {
                const location = row.original.location;
                const levelId = row.original.levelId;
                if (!location && !levelId)
                  return <span className="text-muted-foreground/70">—</span>;
                const locationName = location?.name || "Unspecified";
                const levelName = levelId ? getLevelName(levelId) : "";
                const levelText = levelName ? `, ${levelName}` : "";
                return (
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <MapPin className="h-3 w-3 shrink-0" />
                    <span>
                      {locationName}
                      {levelText}
                    </span>
                  </div>
                );
              },
            } satisfies ColumnDef<Equipment>,
          ]
        : []),
      {
        accessorKey: "departments",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Departments" />
        ),
        enableSorting: false,
        cell: ({ row }) => {
          const departments = row.original.departments;
          if (!departments || departments.length === 0)
            return <span className="text-muted-foreground/70">—</span>;
          if (departments.length === 1) {
            const dept = departments[0]!;
            return (
              <div className="flex items-center gap-2">
                <DepartmentIcon
                  department={dept}
                  containerSize={24}
                  size={14}
                />
                <span className="text-sm">{dept.name}</span>
              </div>
            );
          }
          return (
            <TooltipProvider delayDuration={200}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="cursor-pointer">
                    <DepartmentIconsStack
                      departments={departments}
                      maxVisible={5}
                    />
                  </div>
                </TooltipTrigger>
                <TooltipContent
                  side="top"
                  hideArrow
                  className="p-3 max-h-48 overflow-y-auto bg-surface text-foreground border shadow-lg max-w-70"
                >
                  <div className="text-xs text-muted-foreground font-medium mb-2">
                    {departments.length} departments
                  </div>
                  <div className="space-y-1.5">
                    {departments.map((dept) => (
                      <div key={dept.id} className="flex items-center gap-2">
                        <DepartmentIcon
                          department={dept}
                          containerSize={24}
                          size={14}
                        />
                        <span className="text-sm">{dept.name}</span>
                      </div>
                    ))}
                  </div>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          );
        },
      },
      {
        accessorKey: "createdAt",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Created" />
        ),
        cell: ({ row }) => {
          const date = new Date(row.original.createdAt);
          return (
            <span className="text-sm text-muted-foreground">
              {date.toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}{" "}
              {date.toLocaleTimeString("en-US", {
                hour: "numeric",
                minute: "2-digit",
              })}
            </span>
          );
        },
      },
    ],
    [showLocation],
  );
}
