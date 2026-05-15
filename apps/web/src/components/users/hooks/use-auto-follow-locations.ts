import { useAlert } from "@/hooks/use-alert";
import { api } from "@/lib/api";
import type {
  LocationAutoFollowUser,
  UserAutoFollowLocation,
} from "@pin/contracts/entities";
import type { SetLocationAutoFollowUsersRequest } from "@pin/contracts/locations";
import type {
  BulkAssignAutoFollowLocationsRequest,
  SetUserAutoFollowLocationsRequest,
} from "@pin/contracts/users";
import { locationKeys, userKeys } from "@pin/query-keys";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useUserAutoFollowLocations(userId: string) {
  return useQuery({
    queryKey: userKeys.autoFollowLocations(userId),
    queryFn: async () => {
      const response = await api.get<{ data: UserAutoFollowLocation[] }>(
        `/users/${userId}/auto-follow-locations`,
      );
      return response.data || [];
    },
    enabled: !!userId,
  });
}

export function useUpdateUserAutoFollowLocations() {
  const queryClient = useQueryClient();
  const { showAlert } = useAlert();

  return useMutation({
    mutationFn: async ({
      userId,
      locationIds,
    }: {
      userId: string;
      locationIds: SetUserAutoFollowLocationsRequest["locationIds"];
    }) => {
      const response = await api.put<{ data: UserAutoFollowLocation[] }>(
        `/users/${userId}/auto-follow-locations`,
        { locationIds },
      );
      return response.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: userKeys.autoFollowLocations(variables.userId),
      });
      showAlert("Auto-follow locations updated", "default");
    },
    onError: (error: Error) => {
      showAlert(
        error.message || "Failed to update auto-follow locations",
        "destructive",
      );
    },
  });
}

export function useLocationAutoFollowUsers(locationId: string) {
  return useQuery({
    queryKey: locationKeys.autoFollowUsers(locationId),
    queryFn: async () => {
      const response = await api.get<{ data: LocationAutoFollowUser[] }>(
        `/locations/${locationId}/auto-follow-users`,
      );
      return response.data || [];
    },
    enabled: !!locationId,
  });
}

export function useUpdateLocationAutoFollowUsers() {
  const queryClient = useQueryClient();
  const { showAlert } = useAlert();

  return useMutation({
    mutationFn: async ({
      locationId,
      userIds,
    }: {
      locationId: string;
      userIds: SetLocationAutoFollowUsersRequest["userIds"];
    }) => {
      const response = await api.put<{ data: LocationAutoFollowUser[] }>(
        `/locations/${locationId}/auto-follow-users`,
        { userIds },
      );
      return response.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: locationKeys.autoFollowUsers(variables.locationId),
      });
      showAlert("Auto-follow users updated", "default");
    },
    onError: (error: Error) => {
      showAlert(
        error.message || "Failed to update auto-follow users",
        "destructive",
      );
    },
  });
}

export function useBulkAssignAutoFollowLocations() {
  const queryClient = useQueryClient();
  const { showAlert } = useAlert();

  return useMutation({
    mutationFn: async ({
      userIds,
      locationIds,
    }: {
      userIds: BulkAssignAutoFollowLocationsRequest["userIds"];
      locationIds: BulkAssignAutoFollowLocationsRequest["locationIds"];
    }) => {
      const response = await api.post<{ data: { created: number } }>(
        "/users/auto-follow-locations/bulk",
        { userIds, locationIds },
      );
      return response.data;
    },
    onSuccess: (data, variables) => {
      variables.userIds.forEach((userId) => {
        queryClient.invalidateQueries({
          queryKey: userKeys.autoFollowLocations(userId),
        });
      });
      variables.locationIds.forEach((locationId) => {
        queryClient.invalidateQueries({
          queryKey: locationKeys.autoFollowUsers(locationId),
        });
      });
      showAlert(
        `Created ${data?.created ?? 0} auto-follow assignments`,
        "default",
      );
    },
    onError: (error: Error) => {
      showAlert(
        error.message || "Failed to bulk assign auto-follow locations",
        "destructive",
      );
    },
  });
}
