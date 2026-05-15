"use client";

import { DepartmentIcon } from "@/components/shared/avatars/department-icon";
import { UserAvatar } from "@/components/shared/avatars/user-avatar";
import { DataTable } from "@/components/shared/tables/data-table";
import { DataTableColumnHeader } from "@/components/shared/tables/data-table-column-header";
import { Badge } from "@/components/ui/badge";
import { formatDate, getFullName } from "@/lib/utils";
import type {
  RecurringSeries,
  SeriesListFilters,
} from "@pin/contracts/entities";
import { type ColumnDef } from "@tanstack/react-table";
import { Repeat } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useMemo } from "react";
import { useSearchSeries, useSeriesList } from "./hooks/use-series-list";

const PAGE_SIZE = 25;

const FREQUENCY_LABELS: Record<string, string> = {
  HOURLY: "Hourly",
  DAILY: "Daily",
  WEEKLY: "Weekly",
  BIWEEKLY: "Biweekly",
  MONTHLY: "Monthly",
  EVERY_3_MONTHS: "Every 3 Mo",
  EVERY_6_MONTHS: "Every 6 Mo",
  YEARLY: "Yearly",
};

function useTableColumns() {
  return useMemo<ColumnDef<RecurringSeries>[]>(
    () => [
      {
        accessorKey: "title",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Title" />
        ),
        size: 300,
        minSize: 300,
        maxSize: 300,
        cell: ({ row }) => {
          const series = row.original;
          const freqLabel =
            FREQUENCY_LABELS[series.frequency] || series.frequency;
          return (
            <div className="flex items-center gap-2">
              <Repeat className="h-4 w-4 text-purple-600 shrink-0" />
              <div className="flex flex-col">
                <span className="font-medium max-w-xs truncate">
                  {series.title || "Untitled"}
                </span>
                <span className="text-xs text-muted-foreground/70">
                  {freqLabel}
                </span>
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "active",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Status" />
        ),
        cell: ({ row }) => {
          const s = row.original;
          const label = s.endDateTime
            ? "Ended"
            : s.pausedAt
              ? "Paused"
              : "Active";
          const color = s.endDateTime
            ? "bg-muted text-muted-foreground"
            : s.pausedAt
              ? "bg-orange-500/15 text-orange-700 dark:text-orange-300"
              : "bg-green-500/15 text-green-700 dark:text-green-300";
          return <Badge className={`${color} text-xs`}>{label}</Badge>;
        },
      },
      {
        accessorKey: "nextOccurrence",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Next Occurrence" />
        ),
        cell: ({ row }) => {
          const s = row.original;
          if (s.endDateTime || !s.active)
            return <span className="text-muted-foreground/70">-</span>;
          return (
            <span className="text-sm text-muted-foreground">
              {formatDate(s.nextOccurrence)}
            </span>
          );
        },
      },
      {
        accessorKey: "assignee",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Assignee" />
        ),
        cell: ({ row }) => {
          const assignee = row.original.assignee;
          const dept = row.original.department;
          if (!assignee) {
            if (dept) {
              return (
                <div className="flex items-center gap-2">
                  <DepartmentIcon
                    department={dept}
                    containerSize={24}
                    size={12}
                  />
                  <span className="text-sm text-muted-foreground">
                    {dept.name}
                  </span>
                </div>
              );
            }
            return <span className="text-muted-foreground/70">-</span>;
          }
          return (
            <div className="flex items-center gap-2">
              <UserAvatar user={assignee} size={24} />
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
          if (!row.original.createdAt)
            return <span className="text-muted-foreground/70">-</span>;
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
    [],
  );
}

interface AllSeriesViewProps {
  search: string;
  listFilters: SeriesListFilters;
  currentPage: number;
  onPageChange: (page: number) => void;
}

export function AllSeriesView({
  search,
  listFilters,
  currentPage,
  onPageChange,
}: AllSeriesViewProps) {
  const router = useRouter();
  const columns = useTableColumns();
  const isSearching = search.trim().length > 0;

  const paginatedFilters: SeriesListFilters = useMemo(
    () => ({
      ...listFilters,
      limit: PAGE_SIZE,
      offset: currentPage * PAGE_SIZE,
    }),
    [listFilters, currentPage],
  );

  const {
    data: seriesData,
    isLoading: isListLoading,
    isFetching: isListFetching,
    error: listError,
  } = useSeriesList(isSearching ? {} : paginatedFilters);

  const {
    data: searchData,
    isLoading: isSearchLoading,
    isFetching: isSearchFetching,
    error: searchError,
  } = useSearchSeries(search, currentPage, PAGE_SIZE);

  const seriesList = useMemo(() => {
    if (isSearching) return searchData?.data ?? [];
    return seriesData?.data ?? [];
  }, [isSearching, searchData, seriesData]);

  const totalCount = isSearching
    ? (searchData?.meta?.totalCount ?? 0)
    : (seriesData?.meta?.totalCount ?? 0);
  const isLoading = isSearching ? isSearchLoading : isListLoading;
  const isFetching = isSearching ? isSearchFetching : isListFetching;
  const error = isSearching ? searchError : listError;

  const handleRowClick = useCallback(
    (series: RecurringSeries) => {
      router.push(`/pins/series/${series.id}`);
    },
    [router],
  );

  return (
    <DataTable
      data={seriesList}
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
      onPageChange={onPageChange}
    />
  );
}
