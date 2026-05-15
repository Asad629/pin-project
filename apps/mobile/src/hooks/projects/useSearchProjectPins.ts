import { projectKeys } from "@pin/query-keys";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { searchPinsForProject } from "src/services/projects";

const PAGE_SIZE = 20;

const useSearchProjectPins = (
  projectId: string,
  query: string,
  categoryId?: string,
) => {
  const {
    data,
    isLoading,
    isFetching,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: projectKeys.mobile.pinsSearch(projectId, { query, categoryId }),
    queryFn: ({ pageParam = 0 }) =>
      searchPinsForProject(projectId, {
        limit: PAGE_SIZE,
        offset: pageParam,
        query,
        categoryId,
      }),
    getNextPageParam: (lastPage, allPages) => {
      const loadedCount = allPages.reduce(
        (sum, page) => sum + page.data.length,
        0,
      );
      return loadedCount < lastPage.meta.totalCount ? loadedCount : undefined;
    },
    initialPageParam: 0,
    enabled: !!projectId,
    staleTime: 0,
    gcTime: 0,
  });

  const pins = useMemo(
    () => data?.pages.flatMap((page) => page.data) ?? [],
    [data?.pages],
  );
  const totalCount = data?.pages[0]?.meta.totalCount ?? 0;

  return {
    pins,
    totalCount,
    isLoading,
    isFetching,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  };
};

export default useSearchProjectPins;
