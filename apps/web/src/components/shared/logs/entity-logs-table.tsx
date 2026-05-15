"use client";

import { UserAvatar } from "@/components/shared/avatars/user-avatar";
import { DataTable } from "@/components/shared/tables/data-table";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import type { ColumnDef } from "@tanstack/react-table";
import { Cpu } from "lucide-react";
import type { ReactNode } from "react";
import { useState } from "react";

import { cn, formatDateAtTime } from "@/lib/utils";

interface LogActor {
  firstName: string;
  lastName: string;
  profilePicture?: string | null;
}

export interface EntityLogTableRow {
  id: string;
  actionLabel: string;
  actionIcon: ReactNode;
  actionColor: string;
  details?: ReactNode;
  actor?: LogActor | null;
  actorName: string;
  isSystemAction?: boolean;
  createdAt: string;
}

const columns: ColumnDef<EntityLogTableRow>[] = [
  {
    accessorKey: "actionLabel",
    header: "Activity",
    size: 230,
    cell: ({ row }) => (
      <div className="flex min-w-0 items-center gap-2">
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border bg-muted/40">
          <span className={row.original.actionColor}>
            {row.original.actionIcon}
          </span>
        </div>
        <span
          className={cn(
            "truncate text-sm font-medium",
            row.original.actionColor,
          )}
        >
          {row.original.actionLabel}
        </span>
      </div>
    ),
  },
  {
    id: "details",
    header: "Details",
    cell: ({ row }) => (
      <div className="min-w-0 max-w-xl overflow-hidden text-sm leading-5 text-muted-foreground [display:-webkit-box] [-webkit-box-orient:vertical] [-webkit-line-clamp:2]">
        {row.original.details || (
          <span className="text-muted-foreground">No additional details</span>
        )}
      </div>
    ),
  },
  {
    id: "actor",
    header: "Actor",
    size: 220,
    cell: ({ row }) => (
      <div className="flex min-w-0 items-center gap-2">
        {row.original.isSystemAction ? (
          <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted">
            <Cpu className="h-3.5 w-3.5 text-muted-foreground" />
          </div>
        ) : (
          <UserAvatar user={row.original.actor} size={24} />
        )}
        <span className="truncate text-sm text-muted-foreground">
          {row.original.actorName}
        </span>
      </div>
    ),
  },
  {
    accessorKey: "createdAt",
    header: "Time",
    size: 190,
    cell: ({ row }) => (
      <span className="whitespace-nowrap text-sm text-muted-foreground tabular-nums">
        {formatDateAtTime(row.original.createdAt)}
      </span>
    ),
  },
];

interface EntityLogsTableProps {
  rows: EntityLogTableRow[];
  totalCount: number;
  pageSize: number;
  currentPage: number;
  onPageChange: (page: number) => void;
  isLoading?: boolean;
  isFetching?: boolean;
  error?: string;
}

function ActorAvatar({
  row,
  size = 24,
}: {
  row: EntityLogTableRow;
  size?: number;
}) {
  if (row.isSystemAction) {
    return (
      <div
        className="flex shrink-0 items-center justify-center rounded-full bg-muted"
        style={{ width: size, height: size }}
      >
        <Cpu className="h-3.5 w-3.5 text-muted-foreground" />
      </div>
    );
  }

  return <UserAvatar user={row.actor} size={size} />;
}

export function EntityLogsTable({
  rows,
  totalCount,
  pageSize,
  currentPage,
  onPageChange,
  isLoading,
  isFetching,
  error,
}: EntityLogsTableProps) {
  const [selectedRow, setSelectedRow] = useState<EntityLogTableRow | null>(
    null,
  );

  return (
    <>
      <DataTable
        data={rows}
        columns={columns}
        hideHeader
        showActions={false}
        enableSorting={false}
        enableColumnVisibility={false}
        isLoading={isLoading}
        isFetching={isFetching}
        error={error}
        totalCount={totalCount}
        pageSize={pageSize}
        currentPage={currentPage}
        onPageChange={onPageChange}
        onRowClick={setSelectedRow}
        emptyTitle="No activity logs"
        emptyDescription="Activity history will appear here"
      />

      <Sheet
        open={!!selectedRow}
        onOpenChange={(open) => {
          if (!open) setSelectedRow(null);
        }}
      >
        <SheetContent className="w-full overflow-y-auto p-0 sm:max-w-xl">
          {selectedRow && (
            <>
              <SheetHeader className="border-b px-6 py-6 pr-16">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full border border-border bg-muted/40">
                  <span className={selectedRow.actionColor}>
                    {selectedRow.actionIcon}
                  </span>
                </div>
                <SheetTitle className={cn("text-xl", selectedRow.actionColor)}>
                  {selectedRow.actionLabel}
                </SheetTitle>
                <SheetDescription>
                  {formatDateAtTime(selectedRow.createdAt)}
                </SheetDescription>
              </SheetHeader>

              <div className="space-y-6 px-6 py-6">
                <section className="space-y-2">
                  <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                    Actor
                  </h3>
                  <div className="flex items-center gap-2">
                    <ActorAvatar row={selectedRow} size={28} />
                    <span className="text-sm font-medium text-foreground">
                      {selectedRow.actorName}
                    </span>
                  </div>
                </section>

                <section className="space-y-2">
                  <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                    Details
                  </h3>
                  <div className="rounded-lg border border-border/70 bg-muted/25 p-4 text-sm leading-6 text-foreground">
                    {selectedRow.details || (
                      <span className="text-muted-foreground">
                        No additional details
                      </span>
                    )}
                  </div>
                </section>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}
