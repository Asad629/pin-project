"use client";

import { useEquipmentList } from "@/components/equipment/hooks/use-equipment";
import { ListToolbar } from "@/components/shared/list-toolbar";
import { SearchInput } from "@/components/shared/search-input";
import { DataTable } from "@/components/shared/tables/data-table";
import { useEquipmentTableColumns } from "@/components/shared/tables/use-equipment-table-columns";
import { useScope } from "@/hooks/use-auth-access";
import { useDebouncedValue, usePaginatedSearch } from "@/lib/hooks";
import { useAuthStore } from "@/lib/stores";
import type {
  Equipment,
  EquipmentFilters as EquipmentFiltersType,
} from "@pin/contracts/entities";
import { equipmentConditionValues } from "@pin/contracts/equipment/values";
import { equipmentKeys } from "@pin/query-keys";
import { useRouter } from "next/navigation";
import {
  parseAsArrayOf,
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
  useQueryStates,
} from "nuqs";
import { useCallback, useEffect, useMemo, useRef } from "react";
import { EquipmentFilters } from "./equipment-filters";

const CONDITION_VALUES = equipmentConditionValues;

const equipmentParsers = {
  search: parseAsString.withDefault(""),
  page: parseAsInteger.withDefault(0),
  departments: parseAsArrayOf(parseAsString).withDefault([]),
  condition: parseAsStringLiteral(CONDITION_VALUES),
  equipmentTypeId: parseAsString,
  building: parseAsString,
  level: parseAsString,
  location: parseAsString,
  endOfLifeYear: parseAsInteger,
};

const PAGE_SIZE = 25;

export function EquipmentListTab() {
  const router = useRouter();
  const scope = useScope();
  const currentUser = useAuthStore((state) => state.user);
  const columns = useEquipmentTableColumns();

  const [params, setParams] = useQueryStates(equipmentParsers, {
    urlKeys: { search: "q" },
  });

  const currentPage = params.page;

  const storeFilters: Partial<EquipmentFiltersType> = useMemo(
    () => ({
      condition: params.condition ?? undefined,
      equipmentTypeId: params.equipmentTypeId ?? undefined,
      departmentIds:
        params.departments.length > 0 ? params.departments : undefined,
      building: params.building ?? undefined,
      levelId: params.level ?? undefined,
      locationId: params.location ?? undefined,
      endOfLifeYear: params.endOfLifeYear ?? undefined,
    }),
    [params],
  );

  const { departmentIds: _dept, ...filtersWithoutDept } = storeFilters;
  const filters = useMemo(() => {
    if (storeFilters.equipmentTypeId) return filtersWithoutDept;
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
  } = useEquipmentList({
    ...filters,
    limit: PAGE_SIZE,
    offset: currentPage * PAGE_SIZE,
  });

  const {
    data: searchData,
    isLoading: isSearchLoading,
    isFetching: isSearchFetching,
    error: searchError,
  } = usePaginatedSearch<Equipment>(
    equipmentKeys.all(),
    "/equipment",
    debouncedSearch,
    currentPage,
    PAGE_SIZE,
  );

  const equipment = useMemo(() => {
    if (isSearching) return searchData?.data ?? [];
    return listResponse?.data ?? [];
  }, [isSearching, searchData, listResponse?.data]);

  const totalCount = isSearching
    ? (searchData?.meta?.totalCount ?? 0)
    : (listResponse?.meta?.totalCount ?? 0);
  const isLoading = isSearching ? isSearchLoading : isListLoading;
  const error = isSearching ? searchError : listError;

  const handleFiltersChange = useCallback(
    (newFilters: Partial<EquipmentFiltersType>) => {
      setParams({
        condition: newFilters.condition ?? null,
        equipmentTypeId: newFilters.equipmentTypeId ?? null,
        departments: newFilters.departmentIds ?? null,
        building: newFilters.building ?? null,
        level: newFilters.levelId ?? null,
        location: newFilters.locationId ?? null,
        endOfLifeYear: newFilters.endOfLifeYear ?? null,
        page: 0,
      });
    },
    [setParams],
  );

  const handleEquipmentClick = useCallback(
    (equipment: Equipment) => {
      router.push(`/equipment/${equipment.id}`);
    },
    [router],
  );

  return (
    <div className="flex flex-col">
      <ListToolbar>
        <EquipmentFilters
          filters={filters}
          onFiltersChange={handleFiltersChange}
          accessibleDepartmentIds={currentUser?.departments?.map((d) => d.id)}
        />

        <SearchInput
          value={params.search}
          onChange={(value) => setParams({ search: value })}
          placeholder="Search equipment..."
          className="max-sm:w-full max-sm:order-last"
        />
      </ListToolbar>

      <div className="mt-1">
        <DataTable
          data={equipment}
          columns={columns}
          hideHeader
          isLoading={isLoading}
          error={error instanceof Error ? error.message : undefined}
          showActions={false}
          isFetching={isSearchFetching && !isLoading}
          totalCount={totalCount}
          pageSize={PAGE_SIZE}
          currentPage={currentPage}
          onPageChange={(page) => setParams({ page })}
          onRowClick={handleEquipmentClick}
        />
      </div>
    </div>
  );
}
