import type { User } from "@pin/contracts/entities";
import { projectKeys } from "@pin/query-keys";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getProjectFollowers, updateProjectFollowers } from "src/services";

const useProjectFollowers = (projectId: string) => {
  const queryClient = useQueryClient();

  const invalidateFollowers = () =>
    queryClient.invalidateQueries({
      queryKey: projectKeys.mobile.followers(projectId),
    });

  const {
    data: followers,
    isLoading,
    isFetching,
    refetch,
    ...queryResult
  } = useQuery<User[] | null>({
    queryKey: projectKeys.mobile.followers(projectId),
    queryFn: async () => await getProjectFollowers(projectId),
    enabled: !!projectId,
  });

  const updateFollowersMutation = useMutation({
    mutationFn: (followerIds: string[]) =>
      updateProjectFollowers(projectId, followerIds),
    onSuccess: () => {
      invalidateFollowers();
      queryClient.invalidateQueries({
        queryKey: projectKeys.mobile.detail(projectId),
      });
    },
  });

  return {
    ...queryResult,
    followers,
    isLoading,
    isFetching,
    refetch,
    updateProjectFollowers: updateFollowersMutation.mutateAsync,
    isUpdatingFollowers: updateFollowersMutation.isPending,
  };
};

export default useProjectFollowers;
