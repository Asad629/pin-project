import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";
import { useMemo } from "react";

const DEFAULT_PAGE_SIZE = 20;
const DEFAULT_STALE_TIME = 2 * 60 * 1000;
const DEFAULT_GC_TIME = 10 * 60 * 1000;

interface PaginatedListConfig<TItem, TResponse, TCounts = undefined> {
  queryKey: readonly unknown[];
  fetchFn: (params: { limit: number; offset: number }) => Promise<TResponse>;
  extractItems: (response: TResponse) => TItem[];
  extractTotalCount: (response: TResponse) => number;
  extractPaginationTotal?: (response: TResponse) => number;
  extractCounts?: (response: TResponse) => TCounts;
  deduplicateKey?: (item: TItem) => string;
  pageSize?: number;
  staleTime?: number;
  gcTime?: number;
  enabled?: boolean;
}

interface PaginatedListReturn<TItem, TCounts = undefined> {
  items: TItem[];
  totalCount: number;
  counts: TCounts extends undefined ? undefined : TCounts;
  isLoading: boolean;
  isFetching: boolean;
  refetch: () => Promise<any>;
  fetchNextPage: () => Promise<any>;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
}

function usePaginatedList<TItem, TResponse, TCounts = undefined>(
  config: PaginatedListConfig<TItem, TResponse, TCounts>,
): PaginatedListReturn<TItem, TCounts> {
  const {
    queryKey,
    fetchFn,
    extractItems,
    extractTotalCount,
    extractPaginationTotal,
    extractCounts,
    deduplicateKey,
    pageSize = DEFAULT_PAGE_SIZE,
    staleTime = DEFAULT_STALE_TIME,
    gcTime = DEFAULT_GC_TIME,
    enabled = true,
  } = config;

  const {
    data,
    isLoading,
    isFetching,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery<TResponse>({
    queryKey,
    queryFn: ({ pageParam = 0 }) =>
      fetchFn({ limit: pageSize, offset: pageParam as number }),
    getNextPageParam: (lastPage, allPages) => {
      const loadedCount = allPages.reduce(
        (sum, page) => sum + extractItems(page).length,
        0,
      );
      const total = extractPaginationTotal
        ? extractPaginationTotal(lastPage)
        : extractTotalCount(lastPage);
      return loadedCount < total ? loadedCount : undefined;
    },
    initialPageParam: 0,
    enabled,
    staleTime,
    gcTime,
    placeholderData: keepPreviousData,
  });

  const items = useMemo(() => {
    const allItems = data?.pages.flatMap((page) => extractItems(page)) ?? [];
    if (!deduplicateKey) return allItems;
    const seen = new Set<string>();
    return allItems.filter((item) => {
      const key = deduplicateKey(item);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [data?.pages]);

  const totalCount = data?.pages[0] ? extractTotalCount(data.pages[0]) : 0;
  const counts = (
    extractCounts && data?.pages[0] ? extractCounts(data.pages[0]) : undefined
  ) as TCounts extends undefined ? undefined : TCounts;

  return {
    items,
    totalCount,
    counts,
    isLoading,
    isFetching,
    refetch,
    fetchNextPage,
    hasNextPage: hasNextPage ?? false,
    isFetchingNextPage,
  };
}

export default usePaginatedList;
