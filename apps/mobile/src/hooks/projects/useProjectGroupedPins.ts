import { projectKeys } from "@pin/query-keys";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getGroupedPinsByProject } from "src/services";

const useProjectGroupedPins = (projectId: string) => {
  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: projectKeys.mobile.groupedPins(projectId),
    queryFn: () => getGroupedPinsByProject(projectId),
    staleTime: 2 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    placeholderData: keepPreviousData,
  });

  return {
    groupedPins: data,
    isLoading,
    isFetching,
    refetch,
  };
};

export default useProjectGroupedPins;
