import { api } from "@/lib/api";
import { useInfiniteQuery } from "@tanstack/react-query";

interface PaginatedPage<T> {
  data: T[];
  meta: { totalCount: number };
}

interface UsePaginatedListOptions {
  pageSize?: number;
  enabled?: boolean;
  extraParams?: Record<string, string>;
}

export function usePaginatedList<T>(
  queryKey: readonly unknown[],
  endpoint: string,
  options?: UsePaginatedListOptions,
) {
  const pageSize = options?.pageSize ?? 25;

  return useInfiniteQuery({
    queryKey,
    queryFn: async ({ pageParam = 0 }): Promise<PaginatedPage<T>> => {
      const params = new URLSearchParams({
        limit: String(pageSize),
        offset: String(pageParam),
      });
      if (options?.extraParams) {
        for (const [key, value] of Object.entries(options.extraParams)) {
          params.set(key, value);
        }
      }
      const response = await api.get<PaginatedPage<T>>(
        `${endpoint}?${params.toString()}`,
      );
      return {
        data: response.data ?? [],
        meta: { totalCount: response.meta?.totalCount ?? 0 },
      };
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      if (lastPage.data.length < pageSize) return undefined;
      const loadedCount = allPages.reduce(
        (sum, page) => sum + page.data.length,
        0,
      );
      return loadedCount;
    },
    enabled: options?.enabled ?? true,
  });
}
