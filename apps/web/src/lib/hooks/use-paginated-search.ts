import { api } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";

interface PaginatedSearchResponse<T> {
  data: T[];
  meta: { totalCount: number };
}

interface UsePaginatedSearchOptions {
  extraParams?: Record<string, string>;
}

export function usePaginatedSearch<T>(
  queryKey: readonly unknown[],
  endpoint: string,
  query: string,
  page: number = 0,
  pageSize: number = 20,
  options?: UsePaginatedSearchOptions,
) {
  return useQuery({
    queryKey: [
      ...queryKey,
      "search",
      query,
      page,
      pageSize,
      options?.extraParams,
    ],
    queryFn: async (): Promise<PaginatedSearchResponse<T>> => {
      if (!query.trim()) return { data: [], meta: { totalCount: 0 } };

      const params = new URLSearchParams({
        q: query.trim(),
        limit: String(pageSize),
        offset: String(page * pageSize),
        ...options?.extraParams,
      });

      return api.get<PaginatedSearchResponse<T>>(
        `${endpoint}/search?${params.toString()}`,
      );
    },
    enabled: query.trim().length > 0,
  });
}
