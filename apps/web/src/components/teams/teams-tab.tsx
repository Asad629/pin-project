"use client";

import { DepartmentIcon } from "@/components/shared/avatars/department-icon";
import { UserAvatar } from "@/components/shared/avatars/user-avatar";
import { UserAvatarsStack } from "@/components/shared/avatars/user-avatars-stack";
import { ListToolbar } from "@/components/shared/list-toolbar";
import { SearchInput } from "@/components/shared/search-input";
import { DataTable } from "@/components/shared/tables/data-table";
import { DataTableColumnHeader } from "@/components/shared/tables/data-table-column-header";
import { usePaginatedDepartments } from "@/components/teams/hooks/use-departments";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useDebouncedValue } from "@/lib/hooks";
import { getFullName } from "@/lib/utils";
import type { Department } from "@pin/contracts/entities";
import { type ColumnDef } from "@tanstack/react-table";
import { useRouter } from "next/navigation";
import { parseAsInteger, parseAsString, useQueryStates } from "nuqs";
import { useCallback, useEffect, useMemo, useRef } from "react";

const PAGE_SIZE = 25;

const listParsers = {
  search: parseAsString.withDefault(""),
  page: parseAsInteger.withDefault(0),
};

export function TeamsTab() {
  const router = useRouter();
  const [params, setParams] = useQueryStates(listParsers, {
    urlKeys: { search: "q" },
  });
  const debouncedSearch = useDebouncedValue(params.search);
  const currentPage = params.page;
  const previousSearch = useRef(debouncedSearch);

  useEffect(() => {
    if (previousSearch.current !== debouncedSearch) {
      previousSearch.current = debouncedSearch;
      setParams({ page: 0 });
    }
  }, [debouncedSearch, setParams]);

  const {
    data: departmentsResponse,
    isLoading,
    isFetching,
    error,
  } = usePaginatedDepartments({
    q: debouncedSearch,
    limit: PAGE_SIZE,
    offset: currentPage * PAGE_SIZE,
  });

  const departments = departmentsResponse?.data ?? [];
  const totalCount = departmentsResponse?.meta.totalCount ?? 0;

  const handleRowClick = useCallback(
    (team: Department) => {
      router.push(`/teams/${team.id}`);
    },
    [router],
  );

  const columns: ColumnDef<Department>[] = useMemo(
    () => [
      {
        accessorKey: "name",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Name" />
        ),
        size: 250,
        minSize: 250,
        maxSize: 250,
        cell: ({ row }) => {
          const dept = row.original;
          return (
            <div className="flex items-center gap-2">
              <DepartmentIcon department={dept} containerSize={24} size={14} />
              <span className="font-medium">{dept.name}</span>
            </div>
          );
        },
      },
      {
        id: "members",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Members" />
        ),
        cell: ({ row }) => {
          const dept = row.original;
          const allMembers = dept.users || [];
          const managerIds = new Set(
            allMembers.filter((u) => u.role.scope === "ALL").map((u) => u.id),
          );

          if (allMembers.length === 0) {
            return <span className="text-muted-foreground/70">—</span>;
          }

          return (
            <TooltipProvider delayDuration={200}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex items-center gap-2 cursor-pointer">
                    <UserAvatarsStack users={allMembers} />
                    <span className="text-sm text-muted-foreground">
                      {allMembers.length}
                    </span>
                  </div>
                </TooltipTrigger>
                <TooltipContent
                  side="top"
                  hideArrow
                  className="p-3 max-h-48 overflow-y-auto bg-surface text-foreground border shadow-lg max-w-70"
                >
                  <div className="text-xs text-muted-foreground font-medium mb-2">
                    {allMembers.length} member
                    {allMembers.length !== 1 ? "s" : ""}
                  </div>
                  <div className="space-y-1.5">
                    {allMembers.map((emp) => (
                      <div key={emp.id} className="flex items-center gap-2">
                        <UserAvatar user={emp} size={24} />
                        <span className="text-sm">{getFullName(emp)}</span>
                        {managerIds.has(emp.id) && (
                          <span className="text-[10px] font-medium bg-blue-500/15 text-blue-700 dark:text-blue-300 px-1.5 py-0.5 rounded-full">
                            Manager
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          );
        },
      },
    ],
    [],
  );

  return (
    <div className="flex flex-col">
      <ListToolbar>
        <SearchInput
          value={params.search}
          onChange={(search) => setParams({ search })}
          placeholder="Search teams..."
          className="max-sm:w-full max-sm:order-last"
        />
      </ListToolbar>

      <div className="mt-1">
        <DataTable
          data={departments}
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
          onPageChange={(page) => setParams({ page })}
        />
      </div>
    </div>
  );
}
