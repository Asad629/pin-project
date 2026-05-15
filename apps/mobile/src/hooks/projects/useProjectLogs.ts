import { projectKeys } from "@pin/query-keys";
import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { getProjectLogs } from "src/services";

const PAGE_SIZE = 20;

const useProjectLogs = (projectId: string) => {
  const {
    data,
    isLoading,
    isFetching,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: projectKeys.mobile.logs(projectId),
    queryFn: ({ pageParam = 0 }) =>
      getProjectLogs(projectId, { limit: PAGE_SIZE, offset: pageParam }),
    getNextPageParam: (lastPage, allPages) => {
      const loadedCount = allPages.reduce(
        (sum, page) => sum + page.data.length,
        0,
      );
      return loadedCount < lastPage.meta.totalCount ? loadedCount : undefined;
    },
    initialPageParam: 0,
    enabled: !!projectId,
    staleTime: 2 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    placeholderData: keepPreviousData,
  });

  const projectLogs = useMemo(
    () => data?.pages.flatMap((page) => page.data) ?? [],
    [data?.pages],
  );
  const totalCount = data?.pages[0]?.meta.totalCount ?? 0;

  return {
    projectLogs,
    totalCount,
    isLoading,
    isFetching,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  };
};

export default useProjectLogs;
