"use client";

import {
  type ColumnDef,
  type ColumnFiltersState,
  type RowSelectionState,
  type SortingState,
  type VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { MoreHorizontal, Search } from "lucide-react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getPageNumbers } from "@/lib/pagination";
import { cn } from "@/lib/utils";
import { DataTableViewOptions } from "./data-table-view-options";

interface DataTableProps<T> {
  data: T[];
  columns: ColumnDef<T>[];

  // Search
  searchPlaceholder?: string;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  countLabel?: string;

  // Header action (flexible - can be Add button, Sync button, etc.)
  headerAction?: React.ReactNode;

  // Filters slot
  filtersSlot?: React.ReactNode;

  // Hide built-in header (search, count, actions) and filters
  hideHeader?: boolean;

  // Row actions
  onEdit?: (item: T) => void;
  onDelete?: (item: T) => void;
  onRowClick?: (item: T) => void;
  getRowClassName?: (item: T) => string | undefined;
  showActions?: boolean;

  // States
  isLoading?: boolean;
  isFetching?: boolean;
  error?: string;
  emptyTitle?: string;
  emptyDescription?: string;

  // Features
  enableSorting?: boolean;
  enableColumnVisibility?: boolean;
  relaxedRows?: boolean;

  // Infinite scroll
  onScrollEnd?: () => void;

  // Row selection
  enableRowSelection?:
    | boolean
    | ((row: import("@tanstack/react-table").Row<T>) => boolean);
  rowSelection?: RowSelectionState;
  onRowSelectionChange?: (selection: RowSelectionState) => void;
  getRowId?: (item: T) => string;

  // Pagination (server-side)
  totalCount?: number;
  pageSize?: number;
  currentPage?: number;
  onPageChange?: (page: number) => void;
}

export function DataTable<T>({
  data,
  columns,
  searchPlaceholder = "Search...",
  searchQuery,
  onSearchChange,
  countLabel,
  headerAction,
  filtersSlot,
  hideHeader = false,
  onEdit,
  onDelete,
  onRowClick,
  getRowClassName,
  showActions = true,
  isLoading,
  isFetching,
  error,
  emptyTitle = "No results found.",
  emptyDescription,
  enableSorting = true,
  enableColumnVisibility = true,
  relaxedRows = false,
  enableRowSelection: enableRowSelectionProp,
  rowSelection: rowSelectionProp,
  onRowSelectionChange,
  getRowId,
  onScrollEnd,
  totalCount,
  pageSize = 25,
  currentPage = 0,
  onPageChange,
}: DataTableProps<T>) {
  "use no memo";
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    [],
  );
  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({});
  const scrollContainerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!onScrollEnd) return;
    const container = scrollContainerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = container;
      if (scrollTop + clientHeight >= scrollHeight - 100) {
        onScrollEnd();
      }
    };

    container.addEventListener("scroll", handleScroll, { passive: true });
    return () => container.removeEventListener("scroll", handleScroll);
  }, [onScrollEnd]);

  // Add actions column if needed
  const tableColumns = React.useMemo<ColumnDef<T>[]>(() => {
    const cols = [...columns];

    if (showActions && (onEdit || onDelete)) {
      cols.push({
        id: "actions",
        header: "Actions",
        cell: ({ row }) => {
          const item = row.original;
          return (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0">
                  <span className="sr-only">Open menu</span>
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {onEdit && (
                  <DropdownMenuItem onClick={() => onEdit(item)}>
                    Edit
                  </DropdownMenuItem>
                )}
                {onDelete && (
                  <DropdownMenuItem
                    onClick={() => onDelete(item)}
                    className="text-red-600"
                  >
                    Delete
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          );
        },
        enableSorting: false,
        enableHiding: false,
      });
    }

    return cols;
  }, [columns, showActions, onEdit, onDelete]);

  // Note: Data filtering is handled by the parent component (tabs)
  // This component focuses on sorting and column visibility
  const rowSelectionState =
    rowSelectionProp !== undefined
      ? {
          sorting,
          columnFilters,
          columnVisibility,
          rowSelection: rowSelectionProp,
        }
      : { sorting, columnFilters, columnVisibility };

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable<T>({
    data: data,
    columns: tableColumns,
    getCoreRowModel: getCoreRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: enableSorting ? getSortedRowModel() : undefined,
    onColumnFiltersChange: setColumnFilters,
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    enableRowSelection: enableRowSelectionProp,
    onRowSelectionChange: onRowSelectionChange
      ? (updater) => {
          const next =
            typeof updater === "function"
              ? updater(rowSelectionProp ?? {})
              : updater;
          onRowSelectionChange(next);
        }
      : undefined,
    getRowId: getRowId ? (row) => getRowId(row) : undefined,
    state: rowSelectionState,
  });

  const hasPagination = onPageChange && totalCount !== undefined;
  const totalPages = hasPagination ? Math.ceil(totalCount / pageSize) : 0;
  const displayCount =
    totalCount !== undefined
      ? totalCount
      : table.getFilteredRowModel().rows.length;

  return (
    <div className="space-y-4">
      {/* Header Section */}
      {!hideHeader && (
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 flex-1 min-w-0">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
              <Input
                placeholder={searchPlaceholder}
                value={searchQuery}
                onChange={(e) => onSearchChange?.(e.target.value)}
                className="h-10 w-full pl-9"
              />
            </div>
            <p className="text-sm text-muted-foreground whitespace-nowrap">
              {isLoading || isFetching ? (
                <span className="inline-flex items-center">
                  <Spinner className="h-4 w-4" />
                </span>
              ) : (
                <>
                  {displayCount} {countLabel}
                </>
              )}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {enableColumnVisibility && <DataTableViewOptions table={table} />}
            {headerAction}
          </div>
        </div>
      )}

      {/* Filters Section */}
      {!hideHeader && filtersSlot && (
        <div className="rounded-2xl border border-border/70 bg-surface p-4 shadow-[var(--shadow-xs)]">
          {filtersSlot}
        </div>
      )}

      {/* Table Container */}
      <div className="overflow-hidden rounded-2xl border border-border/70 bg-surface shadow-[var(--shadow-sm)]">
        <div ref={scrollContainerRef} className="overflow-auto">
          <Table>
            <TableHeader className="sticky top-0 z-10 bg-table-header backdrop-blur-md">
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow
                  key={headerGroup.id}
                  className="border-b border-border/60 hover:bg-table-header"
                >
                  {headerGroup.headers.map((header) => {
                    return (
                      <TableHead
                        key={header.id}
                        className="h-12 text-[11px] font-semibold uppercase tracking-[0.12em] text-text-secondary"
                        style={
                          header.column.columnDef.size
                            ? {
                                width: header.column.columnDef.size,
                                minWidth: header.column.columnDef.minSize,
                                maxWidth: header.column.columnDef.maxSize,
                              }
                            : undefined
                        }
                      >
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext(),
                            )}
                      </TableHead>
                    );
                  })}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: pageSize }).map((_, index) => (
                  <TableRow key={`skeleton-${index}`} className="border-b">
                    {tableColumns.map((_, colIndex) => (
                      <TableCell
                        key={`skeleton-cell-${index}-${colIndex}`}
                        className="h-15"
                      >
                        <Skeleton className="h-4 w-full" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : error ? (
                <TableRow>
                  <TableCell
                    colSpan={tableColumns.length}
                    className="h-32 text-center"
                  >
                    <div className="flex flex-col items-center justify-center gap-2">
                      <p className="text-sm font-medium text-destructive">
                        {error}
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() && "selected"}
                    onClick={() => {
                      if (enableRowSelectionProp && row.getCanSelect()) {
                        row.toggleSelected(!row.getIsSelected());
                      } else {
                        onRowClick?.(row.original);
                      }
                    }}
                    className={cn(
                      "border-b transition-colors",
                      (onRowClick || enableRowSelectionProp) &&
                        "cursor-pointer hover:bg-muted/35",
                      row.getIsSelected() && "bg-muted/50",
                      getRowClassName?.(row.original),
                    )}
                  >
                    {row.getVisibleCells().map((cell) => {
                      const hasFixedSize = !!cell.column.columnDef.size;
                      return (
                        <TableCell
                          key={cell.id}
                          className={cn(
                            relaxedRows ? "h-auto py-4 align-top" : "h-15",
                            hasFixedSize && "overflow-hidden",
                          )}
                          style={
                            hasFixedSize
                              ? {
                                  width: cell.column.columnDef.size,
                                  minWidth: cell.column.columnDef.minSize,
                                  maxWidth: cell.column.columnDef.maxSize,
                                }
                              : undefined
                          }
                        >
                          <div
                            className={cn(
                              hasFixedSize && !relaxedRows && "truncate",
                            )}
                          >
                            {flexRender(
                              cell.column.columnDef.cell,
                              cell.getContext(),
                            )}
                          </div>
                        </TableCell>
                      );
                    })}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={tableColumns.length}
                    className="h-32 text-center"
                  >
                    <div className="flex flex-col items-center justify-center gap-2">
                      <p className="text-sm text-muted-foreground">
                        {emptyTitle}
                      </p>
                      {emptyDescription ? (
                        <p className="text-xs text-muted-foreground">
                          {emptyDescription}
                        </p>
                      ) : searchQuery ? (
                        <p className="text-xs text-muted-foreground">
                          Try adjusting your search or filters.
                        </p>
                      ) : null}
                    </div>
                  </TableCell>
                </TableRow>
              )}
              {isFetching && !isLoading && data.length > 0 && (
                <TableRow>
                  <TableCell
                    colSpan={tableColumns.length}
                    className="h-14 text-center"
                  >
                    <Spinner className="h-4 w-4 mx-auto" />
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Pagination */}
      {hasPagination && (
        <div className="grid grid-cols-3 items-center shrink-0 py-4">
          <span className="text-sm text-muted-foreground tabular-nums whitespace-nowrap">
            {totalCount! > 0
              ? `${currentPage * pageSize + 1}–${Math.min(
                  (currentPage + 1) * pageSize,
                  totalCount!,
                )} of ${totalCount!.toLocaleString()}`
              : "0 of 0"}
          </span>
          {hasPagination && totalPages > 1 && (
            <>
              <Pagination className="mx-auto w-auto">
                <PaginationContent className="gap-0.5">
                  <PaginationItem>
                    <PaginationPrevious
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        if (currentPage > 0 && !isLoading) {
                          onPageChange!(currentPage - 1);
                        }
                      }}
                      className={
                        currentPage === 0 || isLoading
                          ? "pointer-events-none opacity-50"
                          : "cursor-pointer"
                      }
                    />
                  </PaginationItem>

                  {getPageNumbers(currentPage, totalPages).map((page, i) =>
                    typeof page === "string" ? (
                      <PaginationItem key={`ellipsis-${i}`}>
                        <PaginationEllipsis />
                      </PaginationItem>
                    ) : (
                      <PaginationItem key={page}>
                        <PaginationLink
                          href="#"
                          onClick={(e) => {
                            e.preventDefault();
                            if (!isLoading) {
                              onPageChange!(page);
                            }
                          }}
                          isActive={currentPage === page}
                          className={
                            isLoading
                              ? "pointer-events-none opacity-50"
                              : currentPage === page
                                ? "pointer-events-none"
                                : "cursor-pointer"
                          }
                        >
                          {page + 1}
                        </PaginationLink>
                      </PaginationItem>
                    ),
                  )}

                  <PaginationItem>
                    <PaginationNext
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        if (currentPage < totalPages - 1 && !isLoading) {
                          onPageChange!(currentPage + 1);
                        }
                      }}
                      className={
                        currentPage >= totalPages - 1 || isLoading
                          ? "pointer-events-none opacity-50"
                          : "cursor-pointer"
                      }
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
              <div />
            </>
          )}
        </div>
      )}
    </div>
  );
}
