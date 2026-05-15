"use client";

import { ListToolbar } from "@/components/shared/list-toolbar";
import { SearchInput } from "@/components/shared/search-input";
import { useDebouncedValue } from "@/lib/hooks";
import type { SeriesListFilters } from "@pin/contracts/entities";
import type { RecurrenceFrequency } from "@pin/contracts/pins";
import {
  parseAsArrayOf,
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
  useQueryStates,
} from "nuqs";
import { useCallback, useEffect, useMemo, useRef } from "react";
import { AllSeriesView } from "./all-series-view";
import { useSearchSeries, useSeriesList } from "./hooks/use-series-list";
import { SeriesFilterBar } from "./series-filters";

const PAGE_SIZE = 25;

const STATUS_VALUES = ["active", "paused", "ended"] as const;
const FREQUENCY_VALUES = [
  "HOURLY",
  "DAILY",
  "WEEKLY",
  "BIWEEKLY",
  "MONTHLY",
  "EVERY_3_MONTHS",
  "EVERY_6_MONTHS",
  "YEARLY",
] as const;

const seriesParsers = {
  search: parseAsString.withDefault(""),
  page: parseAsInteger.withDefault(0),
  statusFilter: parseAsStringLiteral(STATUS_VALUES),
  frequencyFilter: parseAsStringLiteral(FREQUENCY_VALUES),
  departmentIds: parseAsArrayOf(parseAsString).withDefault([]),
};

export function SeriesTab() {
  const [params, setParams] = useQueryStates(seriesParsers, {
    urlKeys: { search: "q" },
  });

  const debouncedSearch = useDebouncedValue(params.search);
  const isSearching = debouncedSearch.trim().length > 0;

  const prevSearch = useRef(debouncedSearch);
  useEffect(() => {
    if (prevSearch.current !== debouncedSearch) {
      prevSearch.current = debouncedSearch;
      setParams({ page: 0 });
    }
  }, [debouncedSearch, setParams]);

  const listFilters: SeriesListFilters = useMemo(
    () => ({
      status: params.statusFilter ?? "active",
      frequency: params.frequencyFilter ?? undefined,
      departmentId: params.departmentIds?.[0],
    }),
    [params.statusFilter, params.frequencyFilter, params.departmentIds],
  );

  useSeriesList(isSearching ? {} : listFilters);

  useSearchSeries(debouncedSearch, params.page, PAGE_SIZE);

  const handleStatusChange = useCallback(
    (status: string | null) => {
      setParams({
        statusFilter: status as "active" | "paused" | "ended" | null,
        page: 0,
      });
    },
    [setParams],
  );

  const handleFrequencyChange = useCallback(
    (frequency: RecurrenceFrequency | null) => {
      setParams({ frequencyFilter: frequency, page: 0 });
    },
    [setParams],
  );

  const handleDepartmentIdsChange = useCallback(
    (ids: string[]) => {
      setParams({ departmentIds: ids, page: 0 });
    },
    [setParams],
  );

  const handleClearFilters = useCallback(() => {
    setParams({
      statusFilter: null,
      frequencyFilter: null,
      departmentIds: [],
      page: 0,
    });
  }, [setParams]);

  const handlePageChange = useCallback(
    (page: number) => {
      setParams({ page });
    },
    [setParams],
  );

  return (
    <div className="flex flex-col">
      <ListToolbar>
        <SeriesFilterBar
          filters={{
            statusFilter: params.statusFilter,
            frequencyFilter: params.frequencyFilter,
            departmentIds: params.departmentIds,
          }}
          onStatusChange={handleStatusChange}
          onFrequencyChange={handleFrequencyChange}
          onDepartmentIdsChange={handleDepartmentIdsChange}
          onClearFilters={handleClearFilters}
        />

        <SearchInput
          value={params.search}
          onChange={(value) => setParams({ search: value })}
          placeholder="Search series..."
          className="max-sm:w-full max-sm:order-last"
        />
      </ListToolbar>

      <div className="mt-1">
        <AllSeriesView
          search={debouncedSearch}
          listFilters={listFilters}
          currentPage={params.page}
          onPageChange={handlePageChange}
        />
      </div>
    </div>
  );
}
