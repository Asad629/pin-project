"use client";

import { usePaginatedInventoryCategories } from "@/components/inventory/hooks/use-inventory";
import { ListToolbar } from "@/components/shared/list-toolbar";
import { SearchInput } from "@/components/shared/search-input";
import { DataTable } from "@/components/shared/tables/data-table";
import { DataTableColumnHeader } from "@/components/shared/tables/data-table-column-header";
import { useDebouncedValue } from "@/lib/hooks";
import type { InventoryCategory } from "@pin/contracts/entities";
import { type ColumnDef } from "@tanstack/react-table";
import { parseAsInteger, parseAsString, useQueryStates } from "nuqs";
import { useEffect, useMemo, useRef } from "react";

interface CategoriesListProps {
  onRowClick?: (category: InventoryCategory) => void;
}

const PAGE_SIZE = 25;

const listParsers = {
  search: parseAsString.withDefault(""),
  page: parseAsInteger.withDefault(0),
};

export function CategoriesList({ onRowClick }: CategoriesListProps) {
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
    data: categoriesResponse,
    isLoading,
    isFetching,
    error,
  } = usePaginatedInventoryCategories({
    q: debouncedSearch,
    limit: PAGE_SIZE,
    offset: currentPage * PAGE_SIZE,
  });

  const categories = categoriesResponse?.data ?? [];
  const totalCount = categoriesResponse?.meta.totalCount ?? 0;

  const columns: ColumnDef<InventoryCategory>[] = useMemo(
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
        accessorKey: "inventoryCount",
        header: ({ column }) => (
          <DataTableColumnHeader column={column} title="Inventory" />
        ),
        cell: ({ row }) => (
          <span className="text-muted-foreground">
            {row.original.inventoryCount ?? 0}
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
          placeholder="Search categories..."
          className="max-sm:w-full max-sm:order-last"
        />
      </ListToolbar>

      <div className="mt-1">
        <DataTable
          data={categories}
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
