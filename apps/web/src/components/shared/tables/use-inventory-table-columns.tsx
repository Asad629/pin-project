"use client";

import { DepartmentIcon } from "@/components/shared/avatars/department-icon";
import { DataTableColumnHeader } from "@/components/shared/tables/data-table-column-header";
import { Badge } from "@/components/ui/badge";
import {
  INVENTORY_STOCK_STATUS_COLORS,
  STOCK_STATUS_LABELS,
  getStockStatus,
} from "@/lib/constants/inventory";
import { getLevelName } from "@/lib/levels";
import type { Inventory } from "@pin/contracts/entities";
import { type ColumnDef } from "@tanstack/react-table";
import { MapPin } from "lucide-react";
import { useMemo } from "react";

interface UseInventoryTableColumnsOptions {
  showLocation?: boolean;
}

export function useInventoryTableColumns(
  options: UseInventoryTableColumnsOptions = {},
): ColumnDef<Inventory>[] {
  const { showLocation = true } = options;

  return useMemo<ColumnDef<Inventory>[]>(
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
        accessorKey: "category",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Category" />
        ),
        cell: ({ row }) => {
          const category = row.original.category;
          if (!category)
            return <span className="text-muted-foreground/70">—</span>;
          return <span className="text-sm">{category.name}</span>;
        },
      },
      {
        accessorKey: "supplier",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Supplier" />
        ),
        cell: ({ row }) => {
          const supplier = row.original.supplier;
          if (!supplier)
            return <span className="text-muted-foreground/70">—</span>;
          return <span className="text-sm">{supplier.name}</span>;
        },
      },
      {
        id: "stockStatus",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Stock Status" />
        ),
        cell: ({ row }) => {
          const status = getStockStatus(row.original);
          return (
            <Badge
              variant="outline"
              className={`${INVENTORY_STOCK_STATUS_COLORS[status]} rounded-md px-2 py-1 text-xs font-semibold`}
            >
              {STOCK_STATUS_LABELS[status]}
            </Badge>
          );
        },
      },
      {
        id: "quantity",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Quantity" />
        ),
        cell: ({ row }) => {
          const qty = row.original.quantityOnHand;
          const unit = row.original.unit;
          if (qty == null)
            return <span className="text-muted-foreground/70">—</span>;
          return (
            <span className="text-sm">
              {qty}
              {unit ? ` ${unit}` : ""}
            </span>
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
                column: import("@tanstack/react-table").Column<Inventory>;
              }) => <DataTableColumnHeader column={column} title="Location" />,
              cell: ({
                row,
              }: {
                row: import("@tanstack/react-table").Row<Inventory>;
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
            } satisfies ColumnDef<Inventory>,
          ]
        : []),
      {
        accessorKey: "department",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Department" />
        ),
        cell: ({ row }) => {
          const department = row.original.department;
          if (!department)
            return <span className="text-muted-foreground/70">—</span>;
          return (
            <div className="flex items-center gap-2">
              <DepartmentIcon
                department={department}
                containerSize={24}
                size={14}
              />
              <span className="text-sm">{department.name}</span>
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
