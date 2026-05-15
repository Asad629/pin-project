"use client";

import { useInventoryList } from "@/components/inventory/hooks/use-inventory";
import { ListToolbar } from "@/components/shared/list-toolbar";
import { SearchInput } from "@/components/shared/search-input";
import { DataTable } from "@/components/shared/tables/data-table";
import { useInventoryTableColumns } from "@/components/shared/tables/use-inventory-table-columns";
import { useScope } from "@/hooks/use-auth-access";
import { useDebouncedValue, usePaginatedSearch } from "@/lib/hooks";
import { useAuthStore } from "@/lib/stores";
import type {
  Inventory,
  InventoryFilters as InventoryFiltersType,
} from "@pin/contracts/entities";
import { inventoryStockStatusValues } from "@pin/contracts/inventory/values";
import { inventoryKeys } from "@pin/query-keys";
import { useRouter } from "next/navigation";
import {
  parseAsArrayOf,
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
  useQueryStates,
} from "nuqs";
import { useCallback, useEffect, useMemo, useRef } from "react";
import { InventoryFilters } from "./inventory-filters";

const STOCK_STATUS_VALUES = inventoryStockStatusValues;

const inventoryParsers = {
  search: parseAsString.withDefault(""),
  page: parseAsInteger.withDefault(0),
  departments: parseAsArrayOf(parseAsString).withDefault([]),
  categories: parseAsArrayOf(parseAsString).withDefault([]),
  status: parseAsStringLiteral(STOCK_STATUS_VALUES),
  level: parseAsString,
};

const PAGE_SIZE = 25;

export function InventoryListTab() {
  const router = useRouter();
  const scope = useScope();
  const currentUser = useAuthStore((state) => state.user);
  const columns = useInventoryTableColumns();

  const [params, setParams] = useQueryStates(inventoryParsers, {
    urlKeys: { search: "q" },
  });
  const currentPage = params.page;

  const storeFilters: Partial<InventoryFiltersType> = useMemo(
    () => ({
      categoriesIds:
        params.categories.length > 0 ? params.categories : undefined,
      status: params.status ?? undefined,
      departmentIds:
        params.departments.length > 0 ? params.departments : undefined,
      levelId: params.level ?? undefined,
    }),
    [params],
  );

  const { departmentIds: _dept, ...filtersWithoutDept } = storeFilters;
  const filters = useMemo(() => {
    if (storeFilters.categoriesIds?.length) return filtersWithoutDept;
    if (scope === "ALL") return storeFilters;
    const userDeptIds = currentUser?.departments?.map((d) => d.id) ?? [];
    return { ...storeFilters, departmentIds: userDeptIds };
  }, [scope, storeFilters, filtersWithoutDept, currentUser?.departments]);

  const debouncedSearch = useDebouncedValue(params.search);
  const isSearching = debouncedSearch.trim().length > 0;
  const prevSearch = useRef(debouncedSearch);
  useEffect(() => {
    if (prevSearch.current !== debouncedSearch) {
      prevSearch.current = debouncedSearch;
      setParams({ page: 0 });
    }
  }, [debouncedSearch, setParams]);

  const {
    data: listResponse,
    isLoading: isListLoading,
    error: listError,
  } = useInventoryList({
    ...filters,
    limit: PAGE_SIZE,
    offset: currentPage * PAGE_SIZE,
  });

  const {
    data: searchData,
    isLoading: isSearchLoading,
    isFetching: isSearchFetching,
    error: searchError,
  } = usePaginatedSearch<Inventory>(
    inventoryKeys.all(),
    "/inventory",
    debouncedSearch,
    currentPage,
    PAGE_SIZE,
  );

  const inventory = useMemo(() => {
    if (isSearching) return searchData?.data ?? [];
    return listResponse?.data ?? [];
  }, [isSearching, searchData, listResponse?.data]);

  const totalCount = isSearching
    ? (searchData?.meta?.totalCount ?? 0)
    : (listResponse?.meta?.totalCount ?? 0);
  const isLoading = isSearching ? isSearchLoading : isListLoading;
  const error = isSearching ? searchError : listError;

  const handleFiltersChange = useCallback(
    (newFilters: Partial<InventoryFiltersType>) => {
      const status = Array.isArray(newFilters.status)
        ? (newFilters.status[0] ?? null)
        : (newFilters.status ?? null);
      setParams({
        categories: newFilters.categoriesIds ?? null,
        status,
        departments: newFilters.departmentIds ?? null,
        level: newFilters.levelId ?? null,
        page: 0,
      });
    },
    [setParams],
  );

  const handleInventoryClick = useCallback(
    (item: Inventory) => {
      router.push(`/inventory/${item.id}`);
    },
    [router],
  );

  return (
    <div className="flex flex-col">
      <ListToolbar>
        <InventoryFilters
          filters={filters}
          onFiltersChange={handleFiltersChange}
          accessibleDepartmentIds={currentUser?.departments?.map((d) => d.id)}
        />

        <SearchInput
          value={params.search}
          onChange={(value) => setParams({ search: value })}
          placeholder="Search inventory..."
          className="max-sm:w-full max-sm:order-last"
        />
      </ListToolbar>

      <div className="mt-1">
        <DataTable
          data={inventory}
          columns={columns}
          hideHeader
          isLoading={isLoading}
          error={error instanceof Error ? error.message : undefined}
          showActions={false}
          isFetching={isSearchFetching && !isLoading}
          totalCount={totalCount}
          pageSize={PAGE_SIZE}
          currentPage={currentPage}
          onPageChange={(p) => setParams({ page: p })}
          onRowClick={handleInventoryClick}
        />
      </div>
    </div>
  );
}
