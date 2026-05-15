"use client";

import { usePinGroupsPaginated } from "@/components/pins/hooks/use-pin-groups";
import { UserAvatar } from "@/components/shared/avatars/user-avatar";
import { ListToolbar } from "@/components/shared/list-toolbar";
import { SearchInput } from "@/components/shared/search-input";
import { DataTable } from "@/components/shared/tables/data-table";
import { DataTableColumnHeader } from "@/components/shared/tables/data-table-column-header";
import { useDebouncedValue } from "@/lib/hooks";
import { getFullName } from "@/lib/utils";
import type { PinGroup } from "@pin/contracts/entities";
import { type ColumnDef } from "@tanstack/react-table";
import { Layers } from "lucide-react";
import { useRouter } from "next/navigation";
import { parseAsInteger, parseAsString, useQueryStates } from "nuqs";
import { useCallback, useEffect, useMemo, useRef } from "react";

const PAGE_SIZE = 25;

const groupParsers = {
  search: parseAsString.withDefault(""),
  page: parseAsInteger.withDefault(0),
};

function useTableColumns() {
  return useMemo<ColumnDef<PinGroup>[]>(
    () => [
      {
        accessorKey: "title",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Name" />
        ),
        size: 300,
        minSize: 300,
        maxSize: 300,
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-md bg-blue-500/10 flex items-center justify-center shrink-0">
              <Layers className="h-3.5 w-3.5 text-blue-600" />
            </div>
            <div className="flex flex-col">
              <span className="font-medium truncate max-w-xs">
                {row.original.title}
              </span>
              {row.original.description && (
                <span className="text-xs text-muted-foreground/70 truncate max-w-xs">
                  {row.original.description}
                </span>
              )}
            </div>
          </div>
        ),
      },
      {
        accessorKey: "pinCount",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Pins" />
        ),
        cell: ({ row }) => (
          <span className="text-sm text-muted-foreground">
            {row.original.totalPinCount ?? row.original.pinCount ?? 0}
          </span>
        ),
      },
      {
        accessorKey: "createdBy",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Created By" />
        ),
        cell: ({ row }) => {
          const creator = row.original.createdBy;
          if (!creator)
            return <span className="text-muted-foreground/70">—</span>;
          return (
            <div className="flex items-center gap-2">
              <UserAvatar user={creator} size={24} />
              <span className="text-sm">{getFullName(creator)}</span>
            </div>
          );
        },
      },
      {
        accessorKey: "lastActivityAt",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Last Activity" />
        ),
        cell: ({ row }) => {
          const date = new Date(row.original.lastActivityAt);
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
    [],
  );
}

export function PinGroupsList() {
  const router = useRouter();
  const columns = useTableColumns();
  const [params, setParams] = useQueryStates(groupParsers, {
    urlKeys: { search: "q" },
  });
  const currentPage = params.page;

  const debouncedSearch = useDebouncedValue(params.search);
  const prevSearch = useRef(debouncedSearch);
  useEffect(() => {
    if (prevSearch.current !== debouncedSearch) {
      prevSearch.current = debouncedSearch;
      setParams({ page: 0 });
    }
  }, [debouncedSearch, setParams]);

  const {
    data: groupsData,
    isLoading,
    isFetching,
    error,
  } = usePinGroupsPaginated({
    search: debouncedSearch || undefined,
    limit: PAGE_SIZE,
    offset: currentPage * PAGE_SIZE,
  });

  const groups = useMemo(() => groupsData?.data ?? [], [groupsData]);

  const totalCount = groupsData?.meta?.totalCount ?? 0;

  const handleRowClick = useCallback(
    (group: PinGroup) => {
      router.push(`/pins/groups/${group.id}`);
    },
    [router],
  );

  return (
    <div className="flex flex-col">
      <ListToolbar>
        <SearchInput
          value={params.search}
          onChange={(value) => setParams({ search: value })}
          placeholder="Search groups..."
          className="max-sm:w-full max-sm:order-last"
        />
      </ListToolbar>

      <div className="mt-1">
        <DataTable
          data={groups}
          columns={columns}
          hideHeader
          isLoading={isLoading}
          isFetching={isFetching && !isLoading}
          error={error instanceof Error ? error.message : undefined}
          showActions={false}
          onRowClick={handleRowClick}
          totalCount={totalCount}
          pageSize={PAGE_SIZE}
          currentPage={currentPage}
          onPageChange={(p) => setParams({ page: p })}
        />
      </div>
    </div>
  );
}
