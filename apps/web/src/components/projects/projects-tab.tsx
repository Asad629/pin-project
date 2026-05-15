"use client";

import { ListToolbar } from "@/components/shared/list-toolbar";
import { SearchInput } from "@/components/shared/search-input";
import { DataTable } from "@/components/shared/tables/data-table";
import { Badge } from "@/components/ui/badge";
import { useDebouncedValue } from "@/lib/hooks/use-debounced-value";
import { cn, formatDate } from "@/lib/utils";
import type { Project } from "@pin/contracts/entities";
import { projectStatusValues } from "@pin/contracts/projects/values";
import { type ColumnDef } from "@tanstack/react-table";
import { useRouter } from "next/navigation";
import {
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
  useQueryStates,
} from "nuqs";
import { useEffect, useMemo, useRef } from "react";
import { useProjectsList, useSearchProjects } from "./hooks";
import { ProjectsFilters } from "./projects-filters";

const STATUS_VALUES = projectStatusValues;
const PAGE_SIZE = 25;

const projectParsers = {
  page: parseAsInteger.withDefault(0),
  search: parseAsString.withDefault(""),
  status: parseAsStringLiteral(STATUS_VALUES).withDefault("ACTIVE"),
};

function ProgressCell({ project }: { project: Project }) {
  const totalPins = project.totalPins ?? 0;
  const totalCompletePins = project.totalCompletePins ?? 0;
  const progress =
    totalPins === 0 ? 0 : Math.floor((totalCompletePins / totalPins) * 100);

  return (
    <div className="min-w-36 space-y-2">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>{progress}%</span>
      </div>
      <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
        <div
          className="h-full rounded-full bg-green-500 transition-all"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}

export function ProjectsTab() {
  const router = useRouter();
  const [params, setParams] = useQueryStates(projectParsers);
  const currentPage = params.page;
  const search = params.search;
  const status = params.status;
  const debouncedSearch = useDebouncedValue(search);
  const isSearching = debouncedSearch.trim().length > 0;
  const previousSearch = useRef(debouncedSearch);

  useEffect(() => {
    if (previousSearch.current !== debouncedSearch) {
      previousSearch.current = debouncedSearch;
      void setParams({ page: 0 });
    }
  }, [debouncedSearch, setParams]);

  const {
    data: pagedData,
    isLoading: isPagedLoading,
    isFetching: isPagedFetching,
    error: pagedError,
  } = useProjectsList(status, currentPage, PAGE_SIZE);
  const {
    data: searchData,
    isLoading: isSearchLoading,
    isFetching: isSearchFetching,
    error: searchError,
  } = useSearchProjects(debouncedSearch, { status }, currentPage, PAGE_SIZE);

  const columns = useMemo<ColumnDef<Project>[]>(
    () => [
      {
        accessorKey: "title",
        header: "Title",
        size: 420,
        minSize: 280,
        maxSize: 576,
        cell: ({ row }) => {
          const project = row.original;
          return (
            <div className="grid min-w-0 max-w-80 xl:max-w-md 2xl:max-w-xl">
              <div className="truncate font-medium">{project.title}</div>
              {project.description ? (
                <div className="mt-0.5 truncate text-xs text-muted-foreground">
                  {project.description}
                </div>
              ) : null}
            </div>
          );
        },
      },
      {
        accessorKey: "targetDate",
        header: "Due",
        size: 140,
        cell: ({ row }) => {
          const value = row.original.targetDate;
          return (
            <span className="text-sm text-muted-foreground">
              {value ? formatDate(value) : "No due date"}
            </span>
          );
        },
      },
      {
        id: "progress",
        header: "Progress",
        size: 180,
        cell: ({ row }) => <ProgressCell project={row.original} />,
      },
      {
        id: "pins",
        header: "Pins",
        size: 90,
        cell: ({ row }) => {
          const project = row.original;
          return (
            <span className="text-sm">
              {project.totalCompletePins ?? 0}/{project.totalPins ?? 0}
            </span>
          );
        },
      },
      {
        accessorKey: "totalCategories",
        header: "Categories",
        size: 120,
        cell: ({ row }) => row.original.totalCategories ?? 0,
      },
      {
        accessorKey: "followers",
        header: "Followers",
        size: 110,
        cell: ({ row }) => row.original.followers?.length ?? 0,
      },
      {
        accessorKey: "status",
        header: "Status",
        size: 120,
        cell: ({ row }) => (
          <Badge
            variant="outline"
            className={cn(
              row.original.status === "COMPLETED"
                ? "bg-green-500/10 text-green-700 border-green-500/20"
                : "bg-blue-500/10 text-blue-700 border-blue-500/20",
            )}
          >
            {row.original.status === "COMPLETED" ? "Completed" : "Active"}
          </Badge>
        ),
      },
    ],
    [],
  );

  const data = isSearching ? (searchData?.data ?? []) : (pagedData?.data ?? []);
  const totalCount = isSearching
    ? (searchData?.meta.totalCount ?? 0)
    : (pagedData?.meta.totalCount ?? 0);
  const isLoading = isSearching ? isSearchLoading : isPagedLoading;
  const isFetching = isSearching ? isSearchFetching : isPagedFetching;
  const error = isSearching ? searchError : pagedError;

  return (
    <div className="flex flex-col">
      <ListToolbar>
        <ProjectsFilters
          status={status}
          onStatusChange={(nextStatus) =>
            setParams({ status: nextStatus, page: 0 })
          }
        />

        <SearchInput
          value={search}
          onChange={(value) => setParams({ search: value })}
          placeholder="Search projects..."
          className="max-sm:w-full max-sm:order-last"
        />
      </ListToolbar>

      <div className="mt-1">
        <DataTable
          data={data}
          columns={columns}
          hideHeader
          showActions={false}
          isLoading={isLoading}
          isFetching={isFetching && !isLoading}
          error={error instanceof Error ? error.message : undefined}
          totalCount={totalCount}
          pageSize={PAGE_SIZE}
          currentPage={currentPage}
          onPageChange={(page) => setParams({ page })}
          onRowClick={(project) => router.push(`/projects/${project.id}`)}
        />
      </div>
    </div>
  );
}
