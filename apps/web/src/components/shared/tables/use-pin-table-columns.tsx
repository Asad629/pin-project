"use client";

import { DepartmentIcon } from "@/components/shared/avatars/department-icon";
import { UserAvatar } from "@/components/shared/avatars/user-avatar";
import { DataTableColumnHeader } from "@/components/shared/tables/data-table-column-header";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { getLevelName } from "@/lib/levels";
import { getFullName } from "@/lib/utils";
import type { Pin } from "@pin/contracts/entities";
import { type ColumnDef } from "@tanstack/react-table";
import {
  AlertTriangle,
  CheckCircle2,
  Circle,
  MapPin,
  Repeat,
  XCircle,
} from "lucide-react";
import { useMemo } from "react";

interface UsePinTableColumnsOptions {
  showLocation?: boolean;
}

export function usePinTableColumns(
  options: UsePinTableColumnsOptions = {},
): ColumnDef<Pin>[] {
  const { showLocation = true } = options;

  return useMemo<ColumnDef<Pin>[]>(
    () => [
      {
        accessorKey: "title",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Title" />
        ),
        size: 280,
        minSize: 280,
        maxSize: 280,
        cell: ({ row }) => {
          const pin = row.original;
          const recurrence = pin.recurrence || pin.recurrenceTemplate;
          return (
            <div className="flex items-center gap-2">
              {pin.urgent && (
                <AlertTriangle className="h-4 w-4 text-red-500 shrink-0" />
              )}
              {recurrence && (
                <Repeat className="h-4 w-4 text-purple-500 shrink-0" />
              )}
              <div className="flex flex-col min-w-0">
                <span className="font-medium max-w-xs truncate">
                  {pin.title || "Untitled"}
                </span>
                {recurrence?.frequency && (
                  <span className="text-xs text-muted-foreground/70 capitalize">
                    {recurrence.frequency.toLowerCase()}
                  </span>
                )}
              </div>
            </div>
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
                column: import("@tanstack/react-table").Column<Pin>;
              }) => <DataTableColumnHeader column={column} title="Location" />,
              cell: ({
                row,
              }: {
                row: import("@tanstack/react-table").Row<Pin>;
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
            } satisfies ColumnDef<Pin>,
          ]
        : []),
      {
        accessorKey: "status",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Status" />
        ),
        cell: ({ row }) => {
          const status = row.original.status;
          let icon;
          let variant: "default" | "secondary" | "destructive" | "outline" =
            "outline";
          let className = "";

          switch (status) {
            case "COMPLETE":
              icon = <CheckCircle2 className="w-3 h-3 mr-1" />;
              variant = "outline";
              className =
                "bg-green-500/15 text-green-700 dark:text-green-300 border-green-500/30";
              break;
            case "IN_PROGRESS":
              icon = <Spinner className="w-3 h-3 mr-1" />;
              variant = "secondary";
              break;
            case "BLOCKED":
              icon = <AlertTriangle className="w-3 h-3 mr-1" />;
              variant = "outline";
              className =
                "bg-yellow-500/15 text-yellow-700 dark:text-yellow-300 border-yellow-500/30";
              break;
            case "CANCELLED":
              icon = <XCircle className="w-3 h-3 mr-1" />;
              variant = "destructive";
              break;
            default:
              icon = <Circle className="w-3 h-3 mr-1" />;
              variant = "outline";
          }

          return (
            <Badge
              variant={variant}
              className={`${className} rounded-md px-2 py-1 text-xs font-semibold`}
            >
              {icon}
              {status.replace("_", " ")}
            </Badge>
          );
        },
      },
      {
        accessorKey: "assignee",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Assigned To" />
        ),
        cell: ({ row }) => {
          const assignee = row.original.assignee;
          const department = row.original.department;
          if (!assignee) {
            return department ? (
              <div className="flex items-center gap-2">
                <DepartmentIcon
                  department={department}
                  containerSize={24}
                  size={14}
                />
                <span className="text-sm text-muted-foreground">
                  {department.name}
                </span>
              </div>
            ) : (
              <span className="text-muted-foreground/70">—</span>
            );
          }
          return (
            <div className="flex items-center gap-2">
              <UserAvatar user={assignee} department={department} size={24} />
              <span className="text-sm">{getFullName(assignee)}</span>
            </div>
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
