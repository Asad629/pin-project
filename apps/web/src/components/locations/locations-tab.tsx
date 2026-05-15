"use client";

import type { LocationFilters as LocationFiltersType } from "@/components/locations/hooks/use-locations";
import {
  useLocationFilterOptions,
  useLocations,
  useSyncLocations,
} from "@/components/locations/hooks/use-locations";
import { LocationFilters } from "@/components/locations/location-filters";
import { ListToolbar } from "@/components/shared/list-toolbar";
import { SearchInput } from "@/components/shared/search-input";
import { DataTable } from "@/components/shared/tables/data-table";
import { DataTableColumnHeader } from "@/components/shared/tables/data-table-column-header";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useHasPermission } from "@/hooks/use-auth-access";
import { useDebouncedValue } from "@/lib/hooks";
import type { Location } from "@pin/contracts/entities";
import { type ColumnDef } from "@tanstack/react-table";
import { RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { parseAsInteger, parseAsString, useQueryStates } from "nuqs";
import { useCallback, useEffect, useMemo, useRef } from "react";

const locationParsers = {
  search: parseAsString.withDefault(""),
  page: parseAsInteger.withDefault(0),
  building: parseAsString,
  level: parseAsString,
};

const PAGE_SIZE = 25;

export function LocationsTab() {
  const router = useRouter();
  const canWrite = useHasPermission("locations.write");

  const [params, setParams] = useQueryStates(locationParsers, {
    urlKeys: { search: "q" },
  });
  const currentPage = params.page;

  const filters: LocationFiltersType = useMemo(
    () => ({
      building: params.building ?? undefined,
      levelId: params.level ?? undefined,
    }),
    [params.building, params.level],
  );

  const debouncedSearch = useDebouncedValue(params.search);
  const prevSearch = useRef(debouncedSearch);
  useEffect(() => {
    if (prevSearch.current !== debouncedSearch) {
      prevSearch.current = debouncedSearch;
      setParams({ page: 0 });
    }
  }, [debouncedSearch, setParams]);

  const { data, isLoading, isFetching, error } = useLocations(
    currentPage,
    debouncedSearch,
    filters,
  );
  const { data: filterOptions } = useLocationFilterOptions();
  const syncLocations = useSyncLocations();

  const locations = data?.data || [];
  const totalCount = data?.meta?.totalCount;

  const handleFiltersChange = useCallback(
    (newFilters: LocationFiltersType) => {
      setParams({
        building: newFilters.building ?? null,
        level: newFilters.levelId ?? null,
        page: 0,
      });
    },
    [setParams],
  );

  const handleRowClick = useCallback(
    (location: Location) => {
      router.push(`/locations/${location.id}`);
    },
    [router],
  );

  const columns: ColumnDef<Location>[] = useMemo(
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
        id: "building",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Building" />
        ),
        cell: ({ row }) => (
          <span className="text-sm text-muted-foreground">
            {row.original.building || "—"}
          </span>
        ),
      },
      {
        id: "levels",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Levels" />
        ),
        cell: ({ row }) => {
          const count = row.original.levelIds?.length ?? 0;
          if (!count)
            return <span className="text-muted-foreground/70">—</span>;
          return (
            <span className="text-sm text-muted-foreground">
              {count} level{count !== 1 ? "s" : ""}
            </span>
          );
        },
      },
      {
        id: "pinsCount",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Active Pins" />
        ),
        cell: ({ row }) => {
          const count = row.original.pinsCount ?? 0;
          return (
            <span
              className={
                count > 0
                  ? "text-sm font-medium"
                  : "text-sm text-muted-foreground/70"
              }
            >
              {count}
            </span>
          );
        },
      },
      {
        id: "equipmentCount",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Equipment" />
        ),
        cell: ({ row }) => {
          const count = row.original.equipmentCount ?? 0;
          return (
            <span
              className={
                count > 0
                  ? "text-sm font-medium"
                  : "text-sm text-muted-foreground/70"
              }
            >
              {count}
            </span>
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
    [],
  );

  return (
    <div className="flex flex-col">
      <ListToolbar>
        <LocationFilters
          filters={filters}
          onFiltersChange={handleFiltersChange}
          buildings={filterOptions?.buildings || []}
          levels={filterOptions?.levels || []}
        />

        <SearchInput
          value={params.search}
          onChange={(value) => setParams({ search: value })}
          placeholder="Search locations..."
          className="max-sm:w-full max-sm:order-last"
        />

        {canWrite && (
          <Button
            variant="outline"
            size="sm"
            className="h-9 rounded-xl"
            onClick={() => syncLocations.mutateAsync()}
            disabled={syncLocations.isPending}
          >
            {syncLocations.isPending ? (
              <Spinner className="h-4 w-4" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            Sync
          </Button>
        )}
      </ListToolbar>

      <div className="mt-1">
        <DataTable
          data={locations}
          columns={columns}
          hideHeader
          isLoading={isLoading && locations.length === 0}
          isFetching={isFetching}
          error={error instanceof Error ? error.message : undefined}
          showActions={false}
          onRowClick={handleRowClick}
          totalCount={!isLoading && !isFetching ? totalCount : undefined}
          pageSize={PAGE_SIZE}
          currentPage={currentPage}
          onPageChange={(p) => setParams({ page: p })}
        />
      </div>
    </div>
  );
}
