import { useQuery } from "@tanstack/react-query";

const DEFAULT_STALE_TIME = 2 * 60 * 1000;

interface EntityDetailsConfig<TEntity> {
  queryKey: readonly unknown[];
  fetchFn: (id: string) => Promise<TEntity | null>;
  id: string | undefined;
  staleTime?: number;
  gcTime?: number;
  enabled?: boolean;
}

function useEntityDetails<TEntity>(config: EntityDetailsConfig<TEntity>) {
  const {
    queryKey,
    fetchFn,
    id,
    staleTime = DEFAULT_STALE_TIME,
    gcTime,
    enabled = true,
  } = config;

  const { data, isLoading, isFetching, refetch, error, ...rest } =
    useQuery<TEntity | null>({
      queryKey: [...queryKey, id],
      queryFn: () => fetchFn(id!),
      enabled: enabled && !!id,
      staleTime,
      ...(gcTime !== undefined && { gcTime }),
    });

  return {
    data,
    isLoading,
    isFetching,
    refetch,
    error,
    ...rest,
  };
}

export default useEntityDetails;
