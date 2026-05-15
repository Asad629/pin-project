"use client";

import { usePaginatedManufacturers } from "@/components/equipment/hooks/use-equipment";
import { ListToolbar } from "@/components/shared/list-toolbar";
import { SearchInput } from "@/components/shared/search-input";
import { DataTable } from "@/components/shared/tables/data-table";
import { DataTableColumnHeader } from "@/components/shared/tables/data-table-column-header";
import { useDebouncedValue } from "@/lib/hooks";
import type { Manufacturer } from "@pin/contracts/entities";
import { type ColumnDef } from "@tanstack/react-table";
import Image from "next/image";
import { parseAsInteger, parseAsString, useQueryStates } from "nuqs";
import { useEffect, useMemo, useRef } from "react";

interface ManufacturersListProps {
  onRowClick?: (manufacturer: Manufacturer) => void;
}

const PAGE_SIZE = 25;

const listParsers = {
  search: parseAsString.withDefault(""),
  page: parseAsInteger.withDefault(0),
};

export function ManufacturersList({ onRowClick }: ManufacturersListProps) {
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
    data: manufacturersResponse,
    isLoading,
    isFetching,
    error,
  } = usePaginatedManufacturers({
    q: debouncedSearch,
    limit: PAGE_SIZE,
    offset: currentPage * PAGE_SIZE,
  });

  const manufacturers = manufacturersResponse?.data ?? [];
  const totalCount = manufacturersResponse?.meta.totalCount ?? 0;

  const columns: ColumnDef<Manufacturer>[] = useMemo(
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
        id: "logo",
        header: "Logo",
        cell: ({ row }) => {
          const m = row.original;
          return m.logo ? (
            <Image
              src={m.logo}
              alt={m.name}
              width={100}
              height={32}
              className="h-8 w-auto object-contain"
              unoptimized
            />
          ) : (
            <span className="text-muted-foreground/70">—</span>
          );
        },
      },
      {
        accessorKey: "equipmentCount",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Equipment" />
        ),
        cell: ({ row }) => (
          <span className="text-muted-foreground">
            {row.original.equipmentCount ?? 0}
          </span>
        ),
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
          placeholder="Search manufacturers..."
          className="max-sm:w-full max-sm:order-last"
        />
      </ListToolbar>

      <div className="mt-1">
        <DataTable
          data={manufacturers}
          columns={columns}
          hideHeader
          onRowClick={onRowClick}
          showActions={false}
          isLoading={isLoading}
          isFetching={isFetching && !isLoading}
          error={error instanceof Error ? error.message : undefined}
          totalCount={totalCount}
          pageSize={PAGE_SIZE}
          currentPage={currentPage}
          onPageChange={(page) => setParams({ page })}
        />
      </div>
    </div>
  );
}
