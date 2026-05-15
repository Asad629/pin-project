"use client";

import { BulkDeletePinsDialog } from "@/components/pins/dialogs/bulk-delete-pins-dialog";
import { useBulkDeletePins } from "@/components/pins/hooks/use-bulk-delete-pins";
import { usePins, useSearchPins } from "@/components/pins/hooks/use-pins";
import { DepartmentIcon } from "@/components/shared/avatars/department-icon";
import { UserAvatar } from "@/components/shared/avatars/user-avatar";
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
import { Spinner } from "@/components/ui/spinner";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useDefaultOwnership, useHasPermission } from "@/hooks/use-auth-access";
import { api } from "@/lib/api";
import { isPinOverdue } from "@/lib/due-date-utils";
import { useDebouncedValue } from "@/lib/hooks";
import { getLevelName } from "@/lib/levels";
import { useAuthStore } from "@/lib/stores";
import { cn, getFullName } from "@/lib/utils";
import type {
  FeedItem,
  Pin,
  PinFilters as PinFiltersType,
  PinGroupListItem,
} from "@pin/contracts/entities";
import {
  activePinStatusFilterValues,
  pinOwnershipFilterValues,
  pinPriorityFilterValues,
  recurrenceFrequencyValues,
} from "@pin/contracts/pins/values";
import { pinKeys } from "@pin/query-keys";
import { useQueryClient } from "@tanstack/react-query";
import { type ColumnDef, type RowSelectionState } from "@tanstack/react-table";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  Circle,
  Layers,
  MapPin,
  Repeat,
  Trash2,
  Users,
  XCircle,
} from "lucide-react";
import { useRouter } from "next/navigation";
import {
  parseAsArrayOf,
  parseAsBoolean,
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
  useQueryStates,
} from "nuqs";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { PinFilters } from "./pin-filters";

const OWNERSHIP_VALUES = pinOwnershipFilterValues;
const STATUS_VALUES = activePinStatusFilterValues;
const PRIORITY_VALUES = pinPriorityFilterValues;
const FREQUENCY_VALUES = recurrenceFrequencyValues;

const pinParsers = {
  search: parseAsString.withDefault(""),
  page: parseAsInteger.withDefault(0),
  departments: parseAsArrayOf(parseAsString).withDefault([]),
  ownership: parseAsStringLiteral(OWNERSHIP_VALUES),
  status: parseAsStringLiteral(STATUS_VALUES),
  priority: parseAsStringLiteral(PRIORITY_VALUES),
  frequency: parseAsStringLiteral(FREQUENCY_VALUES),
  level: parseAsString,
  from: parseAsString,
  to: parseAsString,
  isPrivate: parseAsBoolean,
  isRecurring: parseAsBoolean,
  isOneTime: parseAsBoolean,
  isPaused: parseAsBoolean,
  isCreated: parseAsBoolean,
  isCompleted: parseAsBoolean,
  groupsOnly: parseAsBoolean,
};

function isGroup(item: FeedItem): item is PinGroupListItem {
  return item.itemType === "group";
}

function useTableColumns(showSelection: boolean, timezone?: string) {
  return useMemo<ColumnDef<FeedItem>[]>(
    () => [
      ...(showSelection
        ? [
            {
              id: "select",
              header: () => null,
              cell: ({
                row,
              }: {
                row: import("@tanstack/react-table").Row<FeedItem>;
              }) => {
                if (isGroup(row.original)) return null;
                return (
                  <div
                    className="flex items-center justify-center w-full h-full min-h-10 cursor-pointer group/check"
                    onClick={(e) => {
                      e.stopPropagation();
                      row.toggleSelected(!row.getIsSelected());
                    }}
                  >
                    <div className="p-2 rounded-md transition-colors group-hover/check:bg-muted">
                      <Checkbox
                        checked={row.getIsSelected()}
                        onCheckedChange={(value) => row.toggleSelected(!!value)}
                        onClick={(e: React.MouseEvent) => e.stopPropagation()}
                        aria-label="Select row"
                        className="size-5"
                      />
                    </div>
                  </div>
                );
              },
              enableSorting: false,
              enableHiding: false,
            } satisfies ColumnDef<FeedItem>,
          ]
        : []),
      {
        accessorKey: "title",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Title" />
        ),
        size: 300,
        minSize: 300,
        maxSize: 300,
        cell: ({ row }) => {
          const item = row.original;

          if (isGroup(item)) {
            return (
              <div className="flex items-center gap-2 min-w-0">
                <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-blue-500/15 shrink-0">
                  <Layers className="h-4 w-4 text-blue-600" />
                </div>
                <div className="flex flex-col min-w-0 flex-1">
                  <span className="font-medium truncate">{item.title}</span>
                  {item.description && (
                    <span className="text-xs text-muted-foreground truncate">
                      {item.description}
                    </span>
                  )}
                </div>
                <Badge variant="secondary" className="text-xs shrink-0">
                  {item.pinCount} pins
                </Badge>
              </div>
            );
          }

          const pin = item as Pin;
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
      {
        accessorKey: "location",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Location" />
        ),
        size: 200,
        minSize: 200,
        maxSize: 200,
        cell: ({ row }) => {
          const item = row.original;
          if (isGroup(item))
            return <span className="text-muted-foreground/70">—</span>;
          const location = (item as Pin).location;
          const levelId = (item as Pin).levelId;
          if (!location && !levelId)
            return <span className="text-muted-foreground/70">—</span>;
          const locationName = location?.name || "Unspecified";
          const levelName = levelId ? getLevelName(levelId) : "";
          const levelText = levelName ? `, ${levelName}` : "";
          return (
            <div className="flex items-center gap-1 text-sm text-muted-foreground max-w-50">
              <MapPin className="h-3 w-3 shrink-0" />
              <span className="truncate">
                {locationName}
                {levelText}
              </span>
            </div>
          );
        },
      },
      {
        accessorKey: "status",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Status" />
        ),
        cell: ({ row }) => {
          const item = row.original;
          if (isGroup(item))
            return <span className="text-muted-foreground/70">—</span>;
          const status = (item as Pin).status;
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
          const item = row.original;
          if (isGroup(item))
            return <span className="text-muted-foreground/70">—</span>;
          const assignee = (item as Pin).assignee;
          const department = (item as Pin).department;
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
        accessorKey: "reportedBy",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Reported By" />
        ),
        cell: ({ row }) => {
          const item = row.original;
          if (isGroup(item))
            return <span className="text-muted-foreground/70">—</span>;
          const reportedBy = (item as Pin).reportedBy;
          if (!reportedBy)
            return <span className="text-muted-foreground/70">—</span>;
          return (
            <div className="flex items-center gap-2">
              <UserAvatar user={reportedBy} size={24} />
              <span className="text-sm">{getFullName(reportedBy)}</span>
            </div>
          );
        },
      },
      {
        accessorKey: "dueDateTime",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Due Date" />
        ),
        cell: ({ row }) => {
          const item = row.original;
          if (isGroup(item))
            return <span className="text-muted-foreground/70">—</span>;
          const dueDate = (item as Pin).dueDateTime;
          if (!dueDate)
            return <span className="text-muted-foreground/70">—</span>;
          const date = new Date(dueDate);
          const isOverdue = isPinOverdue(
            dueDate,
            (item as Pin).status === "COMPLETE",
            timezone,
          );
          return (
            <span
              className={`text-sm ${
                isOverdue
                  ? "text-red-600 font-semibold"
                  : "text-muted-foreground"
              }`}
            >
              {date.toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
                hour: "numeric",
                minute: "2-digit",
              })}
            </span>
          );
        },
      },
      {
        accessorKey: "followers",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Followers" />
        ),
        cell: ({ row }) => {
          const item = row.original;
          if (isGroup(item))
            return <span className="text-muted-foreground/70">—</span>;
          const followers = (item as Pin).followers || [];
          if (followers.length === 0)
            return <span className="text-muted-foreground/70">—</span>;
          return (
            <TooltipProvider delayDuration={200}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground cursor-pointer">
                    <Users className="h-3 w-3" />
                    <span>{followers.length}</span>
                  </div>
                </TooltipTrigger>
                <TooltipContent
                  side="top"
                  hideArrow
                  className="p-3 max-h-48 overflow-y-auto bg-surface text-foreground border shadow-lg max-w-70"
                >
                  <div className="text-xs text-muted-foreground font-medium mb-2">
                    {followers.length} follower
                    {followers.length !== 1 ? "s" : ""}
                  </div>
                  <div className="space-y-1.5">
                    {followers.map((follower) => (
                      <div
                        key={follower.id}
                        className="flex items-center gap-2"
                      >
                        <UserAvatar user={follower} size={24} />
                        <span className="text-sm">{getFullName(follower)}</span>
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
          const item = row.original;
          if (isGroup(item))
            return <span className="text-muted-foreground/70">—</span>;
          const date = new Date(item.createdAt);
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
    [showSelection, timezone],
  );
}

export function PinsTab() {
  const router = useRouter();
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [bulkDeleteDialogOpen, setBulkDeleteDialogOpen] = useState(false);
  const [selectionMode, setSelectionMode] = useState(false);

  const defaultOwnership = useDefaultOwnership();
  const canDeletePins = useHasPermission("pins.delete");
  const user = useAuthStore((state) => state.user);
  const [params, setParams] = useQueryStates(pinParsers, {
    urlKeys: { search: "q" },
  });
  const bulkDeleteMutation = useBulkDeletePins();
  const queryClient = useQueryClient();

  const tenant = useAuthStore((state) => state.tenant);
  const tenantTimezone = tenant?.timezone || "America/New_York";
  const columns = useTableColumns(selectionMode, tenantTimezone);

  const currentPage = params.page;
  const activeOwnership = params.ownership ?? defaultOwnership;

  useEffect(() => {
    if (!params.ownership) {
      setParams({ ownership: defaultOwnership });
    }
  }, [params.ownership, defaultOwnership, setParams]);
  const accessibleDepartmentIds = useMemo(
    () => user?.departments?.map((d) => d.id) ?? [],
    [user?.departments],
  );

  const deptInitRef = useRef(false);
  useEffect(() => {
    if (deptInitRef.current) return;
    if (!user) return;
    deptInitRef.current = true;
    if (params.departments.length === 0 && accessibleDepartmentIds.length > 0) {
      setParams(
        { departments: accessibleDepartmentIds },
        { history: "replace" },
      );
    }
  }, [user, params.departments, accessibleDepartmentIds, setParams]);

  const filters: Partial<PinFiltersType> = useMemo(
    () => ({
      ownership: activeOwnership,
      departmentIds:
        params.departments.length > 0 ? params.departments : undefined,
      status: params.status ?? undefined,
      priority: params.priority ?? undefined,
      isPrivate: params.isPrivate ?? undefined,
      isRecurring: params.isRecurring ?? undefined,
      isOneTime: params.isOneTime ?? undefined,
      recurrenceFrequency: params.frequency ?? undefined,
      isPaused: params.isPaused ?? undefined,
      isCreated: params.isCreated ?? undefined,
      isCompleted: params.isCompleted ?? undefined,
      groupsOnly: params.groupsOnly ?? undefined,
      levelId: params.level ?? undefined,
      createdAfter: params.from ?? undefined,
      createdBefore: params.to ?? undefined,
      showGroups:
        activeOwnership !== "assigned" && activeOwnership !== "following",
    }),
    [params, activeOwnership],
  );

  const debouncedSearchQuery = useDebouncedValue(params.search);
  const isSearching = debouncedSearchQuery.trim().length > 0;
  const prevSearch = useRef(debouncedSearchQuery);
  useEffect(() => {
    if (prevSearch.current !== debouncedSearchQuery) {
      prevSearch.current = debouncedSearchQuery;
      setParams({ page: 0 });
    }
  }, [debouncedSearchQuery, setParams]);

  const selectedPinIds = useMemo(
    () => Object.keys(rowSelection).filter((key) => rowSelection[key]),
    [rowSelection],
  );
  const selectedCount = selectedPinIds.length;

  const PAGE_SIZE = 25;

  const {
    data: pinsData,
    isLoading: isListLoading,
    isFetching: isListFetching,
    error: listError,
  } = usePins({
    ...filters,
    limit: PAGE_SIZE,
    offset: currentPage * PAGE_SIZE,
  });

  const {
    data: searchData,
    isLoading: isSearchLoading,
    isFetching: isSearchFetching,
    error: searchError,
  } = useSearchPins(debouncedSearchQuery, filters, currentPage, PAGE_SIZE);

  const feedItems = useMemo((): FeedItem[] => {
    if (isSearching) {
      return (searchData?.data ?? []) as FeedItem[];
    }
    return (pinsData?.data ?? []) as FeedItem[];
  }, [isSearching, searchData, pinsData]);

  const [titlesById, setTitlesById] = useState<Record<string, string>>({});
  const [lastFeedItems, setLastFeedItems] = useState(feedItems);
  if (feedItems !== lastFeedItems) {
    setLastFeedItems(feedItems);
    setTitlesById((prev) => {
      const next = { ...prev };
      let changed = false;
      for (const item of feedItems) {
        const title = item.title ?? "";
        if (next[item.id] !== title) {
          next[item.id] = title;
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }

  const selectedTitles = useMemo(
    () => selectedPinIds.map((id) => titlesById[id] ?? ""),
    [selectedPinIds, titlesById],
  );

  const ownershipCounts = pinsData?.meta?.counts;
  const ownership = filters.ownership || defaultOwnership;

  const totalCount = isSearching
    ? (searchData?.meta?.totalCount ?? 0)
    : filters.showGroups
      ? (pinsData?.meta?.feedCount ?? pinsData?.meta?.totalCount ?? 0)
      : ownershipCounts
        ? (ownershipCounts[ownership as keyof typeof ownershipCounts] ?? 0)
        : (pinsData?.meta?.totalCount ?? 0);
  const isLoading = isSearching ? isSearchLoading : isListLoading;
  const error = isSearching ? searchError : listError;

  const handleFiltersChange = useCallback(
    (newFilters: Partial<PinFiltersType>) => {
      setParams({
        ownership: newFilters.ownership ?? null,
        departments: newFilters.departmentIds ?? null,
        status: newFilters.status ?? null,
        priority: newFilters.priority ?? null,
        frequency: newFilters.recurrenceFrequency ?? null,
        level: newFilters.levelId ?? null,
        from: newFilters.createdAfter ?? null,
        to: newFilters.createdBefore ?? null,
        isPrivate: newFilters.isPrivate || null,
        isRecurring: newFilters.isRecurring || null,
        isOneTime: newFilters.isOneTime || null,
        isPaused: newFilters.isPaused || null,
        isCreated: newFilters.isCreated || null,
        isCompleted: newFilters.isCompleted || null,
        groupsOnly: newFilters.groupsOnly || null,
        page: 0,
      });
      setRowSelection({});
    },
    [setParams],
  );

  const handlePageChange = useCallback(
    (page: number) => {
      setParams({ page });
    },
    [setParams],
  );

  const handleRowClick = useCallback(
    (item: FeedItem) => {
      if (isGroup(item)) {
        if (selectionMode) return;
        router.push(`/pins/groups/${item.id}`);
        return;
      }
      router.push(`/pins/${item.id}`);
    },
    [router, selectionMode],
  );

  const handleBulkDelete = useCallback(async () => {
    const deletedIds = [...selectedPinIds];
    const count = deletedIds.length;
    try {
      await bulkDeleteMutation.mutateAsync(deletedIds);
      setBulkDeleteDialogOpen(false);
      setRowSelection({});
      setSelectionMode(false);
      toast.success(`Deleted ${count} ${count === 1 ? "pin" : "pins"}`, {
        action: {
          label: "Undo",
          onClick: async () => {
            try {
              await api.post("/pins/bulk-restore", { pinIds: deletedIds });
              queryClient.invalidateQueries({ queryKey: pinKeys.lists() });
              queryClient.invalidateQueries({ queryKey: pinKeys.maps() });
              queryClient.invalidateQueries({ queryKey: pinKeys.searches() });
              toast.success(
                `Restored ${count} ${count === 1 ? "pin" : "pins"}`,
              );
            } catch {
              toast.error("Failed to restore pins");
            }
          },
        },
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete pins");
    }
  }, [bulkDeleteMutation, selectedPinIds, queryClient]);

  const getRowId = useCallback((item: FeedItem) => item.id, []);

  const isRowSelectable = useCallback(
    (row: import("@tanstack/react-table").Row<FeedItem>) =>
      !isGroup(row.original),
    [],
  );

  return (
    <div className="flex flex-col">
      <ListToolbar>
        <PinFilters
          filters={filters}
          onFiltersChange={handleFiltersChange}
          defaultOwnership={defaultOwnership}
          accessibleDepartmentIds={accessibleDepartmentIds}
          ownershipCounts={ownershipCounts}
          isLoadingCounts={isListLoading}
        />

        <SearchInput
          value={params.search}
          onChange={(value) => {
            setParams({ search: value });
            setRowSelection({});
          }}
          placeholder="Search pins..."
          className="max-sm:w-full max-sm:order-last"
        />

        {canDeletePins && (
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
            {selectionMode && selectedCount > 0 && (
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
                  <DropdownMenuItem
                    onClick={() => setBulkDeleteDialogOpen(true)}
                    className="text-destructive focus:text-destructive"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete {selectedCount}{" "}
                    {selectedCount === 1 ? "pin" : "pins"}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        )}
      </ListToolbar>

      {/* Content area */}
      <div className="mt-1">
        <DataTable
          data={feedItems}
          columns={columns}
          hideHeader
          isLoading={isLoading}
          isFetching={
            (isSearching ? isSearchFetching : isListFetching) && !isLoading
          }
          error={error instanceof Error ? error.message : undefined}
          showActions={false}
          onRowClick={handleRowClick}
          getRowClassName={(item) =>
            selectionMode && isGroup(item)
              ? "opacity-50 cursor-not-allowed hover:!bg-transparent"
              : undefined
          }
          totalCount={totalCount}
          pageSize={PAGE_SIZE}
          currentPage={currentPage}
          onPageChange={handlePageChange}
          enableRowSelection={selectionMode ? isRowSelectable : undefined}
          rowSelection={selectionMode ? rowSelection : undefined}
          onRowSelectionChange={selectionMode ? setRowSelection : undefined}
          getRowId={getRowId}
        />
      </div>

      <BulkDeletePinsDialog
        open={bulkDeleteDialogOpen}
        onOpenChange={setBulkDeleteDialogOpen}
        onDelete={handleBulkDelete}
        isDeleting={bulkDeleteMutation.isPending}
        count={selectedCount}
        titles={selectedTitles}
      />
    </div>
  );
}
