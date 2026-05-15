import type { PaginatedResponse } from "@pin/contracts/common";
import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import useDebounce from "./useDebounce";

const DEFAULT_PAGE_SIZE = 20;
const DEFAULT_STALE_TIME = 10_000;
const DEFAULT_GC_TIME = 10_000;
const DEFAULT_DEBOUNCE_MS = 300;

interface PaginatedSearchConfig<TItem, TFilters = undefined> {
  queryKeyPrefix: string;
  searchFn: (params: {
    query: string;
    limit: number;
    offset: number;
    filters?: TFilters;
  }) => Promise<PaginatedResponse<TItem>>;
  initialQuery?: string;
  pageSize?: number;
  staleTime?: number;
  gcTime?: number;
  debounceMs?: number;
  filters?: TFilters;
  extraQueryKeys?: unknown[];
}

interface PaginatedSearchReturn<TItem> {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  searchResults: TItem[];
  totalCount: number;
  isLoading: boolean;
  error: Error | null;
  clearSearch: () => void;
  hasQuery: boolean;
  fetchNextPage: () => void;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
}

function usePaginatedSearch<TItem, TFilters = undefined>(
  config: PaginatedSearchConfig<TItem, TFilters>,
): PaginatedSearchReturn<TItem> {
  const {
    queryKeyPrefix,
    searchFn,
    initialQuery = "",
    pageSize = DEFAULT_PAGE_SIZE,
    staleTime = DEFAULT_STALE_TIME,
    gcTime = DEFAULT_GC_TIME,
    debounceMs = DEFAULT_DEBOUNCE_MS,
    filters,
    extraQueryKeys = [],
  } = config;

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const debouncedSearchQuery = useDebounce(searchQuery, debounceMs);

  const hasQuery = debouncedSearchQuery.trim().length > 0;

  const {
    data,
    isLoading,
    isFetching,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: [queryKeyPrefix, debouncedSearchQuery, ...extraQueryKeys],
    queryFn: ({ pageParam = 0 }) =>
      searchFn({
        query: debouncedSearchQuery,
        limit: pageSize,
        offset: pageParam,
        filters,
      }),
    getNextPageParam: (lastPage, allPages) => {
      const loadedCount = allPages.reduce(
        (sum, page) => sum + page.data.length,
        0,
      );
      return loadedCount < lastPage.meta.totalCount ? loadedCount : undefined;
    },
    initialPageParam: 0,
    enabled: hasQuery,
    staleTime,
    gcTime,
    placeholderData: keepPreviousData,
  });

  const searchResults = useMemo(
    () => (hasQuery ? (data?.pages.flatMap((page) => page.data) ?? []) : []),
    [data?.pages, hasQuery],
  );

  const totalCount = data?.pages[0]?.meta.totalCount ?? 0;

  const clearSearch = (): void => {
    setSearchQuery("");
  };

  return {
    searchQuery,
    setSearchQuery,
    searchResults,
    totalCount,
    isLoading: isLoading || (isFetching && !isFetchingNextPage),
    error,
    clearSearch,
    hasQuery,
    fetchNextPage,
    hasNextPage: hasNextPage ?? false,
    isFetchingNextPage,
  };
}

export default usePaginatedSearch;
