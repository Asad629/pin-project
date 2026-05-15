import type { Project, ProjectsListResponse } from "@pin/contracts/entities";
import type { ProjectListQuery } from "@pin/contracts/projects";
import { projectKeys } from "@pin/query-keys";
import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { getMyProjectsList } from "src/services";

const PAGE_SIZE = 20;

interface UseProjectsListReturn {
  projects: Project[];
  totalActive: number;
  totalCompleted: number;
  isLoading: boolean;
  isFetching: boolean;
  refetch: () => Promise<any>;
  fetchNextPage: () => Promise<any>;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
}

function useProjectsList(
  filters: Partial<ProjectListQuery>,
  enabled: boolean = true,
): UseProjectsListReturn {
  const queryKey = projectKeys.list(filters);

  const {
    data,
    isLoading,
    isFetching,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery<ProjectsListResponse>({
    queryKey,
    queryFn: ({ pageParam = 0 }) =>
      getMyProjectsList({
        ...filters,
        limit: PAGE_SIZE,
        offset: pageParam as number,
      }),
    getNextPageParam: (lastPage, allPages) => {
      const loadedCount = allPages.reduce(
        (sum, page) => sum + page.data.length,
        0,
      );
      return loadedCount < lastPage.meta.totalCount ? loadedCount : undefined;
    },
    initialPageParam: 0,
    enabled,
    staleTime: 2 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    placeholderData: keepPreviousData,
  });

  const projects = useMemo(
    () => data?.pages.flatMap((page) => page.data) ?? [],
    [data?.pages],
  );

  const totalActive = data?.pages[0]?.meta.totalActive ?? 0;
  const totalCompleted = data?.pages[0]?.meta.totalCompleted ?? 0;

  return {
    projects,
    totalActive,
    totalCompleted,
    isLoading,
    isFetching,
    refetch,
    fetchNextPage,
    hasNextPage: hasNextPage ?? false,
    isFetchingNextPage,
  };
}

export default useProjectsList;
