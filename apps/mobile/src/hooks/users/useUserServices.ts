import type { User } from "@pin/contracts/entities";
import type { UpdateUserRequest } from "@pin/contracts/users";
import { userKeys } from "@pin/query-keys";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getUser, updateUser } from "services/user";
import { ErrorAlert } from "shared/components/alerts/ErrorAlert";
import { useUserProfile, useUserProfileStore } from "src/stores";

const useUserServices = (queryOptions = {}) => {
  const userProfile = useUserProfile();
  const userId = userProfile?.id;
  const queryClient = useQueryClient();

  const {
    data: user,
    isLoading,
    isFetching,
    refetch,
    ...queryResult
  } = useQuery<User | null>({
    queryKey: userKeys.mobile.detail(userId),
    queryFn: async () => await getUser(userId),
    enabled: !!userId,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    ...queryOptions,
  });

  const updateUserMutation = useMutation({
    mutationFn: async (data: UpdateUserRequest) =>
      await updateUser(userId, data),
    onMutate: async (newData) => {
      await queryClient.cancelQueries({
        queryKey: userKeys.mobile.detail(userId),
      });
      const previous = queryClient.getQueryData<User>(
        userKeys.mobile.detail(userId),
      );

      queryClient.setQueryData<User | null>(
        userKeys.mobile.detail(userId),
        (old) => (old ? { ...old, ...newData } : old),
      );

      return { previous };
    },
    onError: (error, _newData, context) => {
      if (context?.previous) {
        queryClient.setQueryData(
          userKeys.mobile.detail(userId),
          context.previous,
        );
      }
      ErrorAlert.show("Failed to update. Please try again.");
      console.error("Error updating user:", error);
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({
        queryKey: userKeys.mobile.details(),
      });
      const fresh = queryClient.getQueryData<User>(
        userKeys.mobile.detail(userId),
      );
      if (fresh) {
        useUserProfileStore.getState().actions.setUserProfile(fresh);
      }
    },
  });

  return {
    ...queryResult,
    user,
    isLoadingUser: isLoading,
    isFetchingUser: isFetching,
    updateUserAsync: updateUserMutation.mutateAsync,
    refetch,
  };
};

export default useUserServices;
