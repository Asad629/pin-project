"use client";

import { DepartmentIcon } from "@/components/shared/avatars/department-icon";
import { UserAvatar } from "@/components/shared/avatars/user-avatar";
import { DepartmentIconsStack } from "@/components/shared/department-icons-stack";
import { LocationsMultiselectDialog } from "@/components/shared/dialogs/locations-multiselect-dialog";
import { ListToolbar } from "@/components/shared/list-toolbar";
import { SearchInput } from "@/components/shared/search-input";
import { DataTable } from "@/components/shared/tables/data-table";
import { DataTableColumnHeader } from "@/components/shared/tables/data-table-column-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useBulkAssignAutoFollowLocations } from "@/components/users/hooks/use-auto-follow-locations";
import { useUsers } from "@/components/users/hooks/use-users";
import { useHasPermission } from "@/hooks/use-auth-access";
import { useDebouncedValue } from "@/lib/hooks";
import { cn, getFullName } from "@/lib/utils";
import type { User } from "@pin/contracts/entities";
import { type ColumnDef, type RowSelectionState } from "@tanstack/react-table";
import { Bell, Check, ChevronDown } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  parseAsArrayOf,
  parseAsInteger,
  parseAsString,
  useQueryStates,
} from "nuqs";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  UserFilters,
  type UserFilters as UserFiltersType,
} from "./user-filters";

const PAGE_SIZE = 25;

const userParsers = {
  search: parseAsString.withDefault(""),
  page: parseAsInteger.withDefault(0),
  departments: parseAsArrayOf(parseAsString).withDefault([]),
  role: parseAsString.withDefault("all"),
};

export function UsersTab() {
  const router = useRouter();
  const canWrite = useHasPermission("users.write");
  const [params, setParams] = useQueryStates(userParsers, {
    urlKeys: { search: "q" },
  });

  const debouncedSearch = useDebouncedValue(params.search);
  const currentPage = params.page;

  const prevSearch = useRef(debouncedSearch);
  useEffect(() => {
    if (prevSearch.current !== debouncedSearch) {
      prevSearch.current = debouncedSearch;
      setParams({ page: 0 });
    }
  }, [debouncedSearch, setParams]);

  const filters: UserFiltersType = useMemo(
    () => ({
      departmentIds:
        params.departments.length > 0 ? params.departments : undefined,
      roleId: params.role,
    }),
    [params.departments, params.role],
  );

  const handleFiltersChange = useCallback(
    (newFilters: UserFiltersType) => {
      setParams({
        departments: newFilters.departmentIds ?? null,
        role: newFilters.roleId ?? "all",
        page: 0,
      });
    },
    [setParams],
  );

  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [selectionMode, setSelectionMode] = useState(false);
  const [isBulkPickerOpen, setIsBulkPickerOpen] = useState(false);
  const bulkAssign = useBulkAssignAutoFollowLocations();

  const {
    data: users,
    totalCount,
    isLoading,
    error,
  } = useUsers({
    q: debouncedSearch || undefined,
    limit: PAGE_SIZE,
    offset: currentPage * PAGE_SIZE,
    departmentIds: filters.departmentIds,
    roleId: filters.roleId !== "all" ? filters.roleId : undefined,
  });
  const selectedIds = useMemo(
    () => Object.keys(rowSelection).filter((id) => rowSelection[id]),
    [rowSelection],
  );

  const handleRowClick = useCallback(
    (user: User) => {
      router.push(`/users/${user.id}`);
    },
    [router],
  );

  const handleBulkAssign = useCallback(
    async (locationIds: string[]) => {
      await bulkAssign.mutateAsync({ userIds: selectedIds, locationIds });
      setIsBulkPickerOpen(false);
      setRowSelection({});
      setSelectionMode(false);
    },
    [bulkAssign, selectedIds],
  );

  const columns: ColumnDef<User>[] = useMemo(
    () => [
      ...(selectionMode
        ? [
            {
              id: "select",
              size: 40,
              minSize: 40,
              maxSize: 40,
              header: ({ table }) => (
                <div
                  className="flex items-center justify-center"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Checkbox
                    checked={
                      table.getIsAllPageRowsSelected() ||
                      (table.getIsSomePageRowsSelected() && "indeterminate")
                    }
                    onCheckedChange={(value) =>
                      table.toggleAllPageRowsSelected(!!value)
                    }
                    aria-label="Select all"
                  />
                </div>
              ),
              cell: ({ row }) => (
                <div
                  className="flex items-center justify-center"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Checkbox
                    checked={row.getIsSelected()}
                    onCheckedChange={(value) => row.toggleSelected(!!value)}
                    aria-label="Select row"
                  />
                </div>
              ),
              enableSorting: false,
              enableHiding: false,
            } as ColumnDef<User>,
          ]
        : []),
      {
        id: "name",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="User" />
        ),
        size: 280,
        minSize: 280,
        maxSize: 280,
        accessorFn: (row) => getFullName(row),
        cell: ({ row }) => {
          const user = row.original;
          return (
            <div className="flex items-center gap-2">
              <UserAvatar user={user} size={32} />
              <div>
                <div className="font-medium">{getFullName(user)}</div>
                <div className="text-xs text-muted-foreground">
                  {user.email}
                </div>
              </div>
            </div>
          );
        },
      },
      {
        id: "departments",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Departments" />
        ),
        cell: ({ row }) => {
          const departments = row.original.departments;
          if (!departments || departments.length === 0) {
            return <span className="text-muted-foreground/70">—</span>;
          }
          if (departments.length === 1) {
            return (
              <div className="flex items-center gap-2">
                <DepartmentIcon
                  department={departments[0]}
                  containerSize={24}
                  size={14}
                />
                <span className="text-sm">{departments[0].name}</span>
              </div>
            );
          }
          return (
            <TooltipProvider delayDuration={200}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="cursor-pointer">
                    <DepartmentIconsStack departments={departments} />
                  </div>
                </TooltipTrigger>
                <TooltipContent
                  side="top"
                  hideArrow
                  className="p-3 max-h-48 overflow-y-auto bg-surface text-foreground border shadow-lg max-w-70"
                >
                  <div className="text-xs text-muted-foreground font-medium mb-2">
                    {departments.length} department
                    {departments.length !== 1 ? "s" : ""}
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
        id: "role",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Role" />
        ),
        accessorFn: (row) => row.role.name,
        cell: ({ row }) => (
          <Badge
            variant={
              row.original.role.scope === "ALL" ? "default" : "secondary"
            }
          >
            {row.original.role.name}
          </Badge>
        ),
      },
      {
        accessorKey: "createdAt",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Created" />
        ),
        cell: ({ row }) => {
          if (!row.original.createdAt)
            return <span className="text-muted-foreground/70">—</span>;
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
    [selectionMode],
  );

  return (
    <div className="flex flex-col">
      <ListToolbar>
        <UserFilters filters={filters} onFiltersChange={handleFiltersChange} />

        <SearchInput
          value={params.search}
          onChange={(value) => setParams({ search: value })}
          placeholder="Search users..."
          className="max-sm:w-full max-sm:order-last"
        />

        {canWrite && (
          <div className="flex items-center gap-2 ml-4">
            <Button
              variant={selectionMode ? "secondary" : "outline"}
              size="sm"
              onClick={() => {
                setSelectionMode((prev) => !prev);
                setRowSelection({});
              }}
              className="gap-2 h-9 rounded-xl"
            >
              <div
                className={cn(
                  "size-4 shrink-0 rounded-[3px] border shadow-xs transition-shadow",
                  selectionMode
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-input",
                )}
              >
                {selectionMode && <Check className="size-4 p-0.5" />}
              </div>
              Select
            </Button>
            {selectionMode && selectedIds.length > 0 && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="default"
                    size="sm"
                    className="gap-2 h-9 rounded-xl"
                  >
                    Actions
                    <ChevronDown className="h-3.5 w-3.5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => setIsBulkPickerOpen(true)}>
                    <Bell className="h-4 w-4 mr-2" />
                    Assign Auto-Follow Locations
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        )}
      </ListToolbar>

      <div className="mt-1">
        <DataTable
          data={users}
          columns={columns}
          hideHeader
          isLoading={isLoading}
          error={error instanceof Error ? error.message : undefined}
          showActions={false}
          onRowClick={handleRowClick}
          totalCount={totalCount}
          pageSize={PAGE_SIZE}
          currentPage={currentPage}
          onPageChange={(p) => setParams({ page: p })}
          enableRowSelection={selectionMode}
          rowSelection={selectionMode ? rowSelection : undefined}
          onRowSelectionChange={selectionMode ? setRowSelection : undefined}
          getRowId={(row) => row.id}
        />
      </div>

      {canWrite && (
        <LocationsMultiselectDialog
          open={isBulkPickerOpen}
          onOpenChange={setIsBulkPickerOpen}
          onConfirm={handleBulkAssign}
          isSubmitting={bulkAssign.isPending}
          title="Assign Auto-Follow Locations"
          description={`Selected users will automatically follow new pins created at the chosen locations. Existing auto-follow assignments will be preserved.`}
          confirmLabel={`Assign to ${selectedIds.length} user${
            selectedIds.length === 1 ? "" : "s"
          }`}
        />
      )}
    </div>
  );
}
