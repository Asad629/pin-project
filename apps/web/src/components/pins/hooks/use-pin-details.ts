import { api } from "@/lib/api";
import { useAuthStore } from "@/lib/stores/auth-store";
import type { Pin } from "@pin/contracts/entities";
import { equipmentKeys, locationKeys, pinKeys } from "@pin/query-keys";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

interface UpdatePinParams {
  pinId: string;
  updateObject: {
    title?: string;
    description?: string;
    urgent?: boolean;
    isPrivate?: boolean;
    dueDateTime?: string | null;
    updateScope?: "this_instance" | "this_and_future";
    equipmentId?: string | null;
    inventoryId?: string | null;
    coordinates?: string | null;
    levelId?: string | null;
    mappedinLocationId?: string | null;
    checklistItems?: string[];
    deletedAt?: string | null;
    tags?: string;
    [key: string]: unknown;
  };
}

interface ChangeStatusParams {
  pinId: string;
  status: string;
  updateScope?: "this_instance" | "this_and_future";
}

interface ReassignParams {
  pinId: string;
  assigneeId?: string | null;
  departmentId: string;
  updateScope?: "this_instance" | "this_and_future";
}

interface UpdateFollowersParams {
  pinId: string;
  followerIds: string[];
  updateScope?: "this_instance" | "this_and_future";
}

interface MarkCompleteParams {
  pinId: string;
  noteContent: string;
  mediaIds?: string[];
  timeSpentMinutes?: number;
}

interface CancelInstanceParams {
  pinId: string;
  reason?: string;
}

interface UpdateMediaParams {
  operation: "add" | "remove";
  mediaIds: string[];
}

export function usePinDetails(pinId: string, currentUserId?: string | null) {
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const userId = currentUserId ?? user?.id ?? null;

  // Invalidation helpers
  const invalidatePin = () =>
    queryClient.invalidateQueries({ queryKey: pinKeys.detail(pinId) });

  const invalidatePinLists = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: pinKeys.maps() }),
      queryClient.invalidateQueries({ queryKey: pinKeys.lists() }),
    ]);

  const invalidateLocationsAndEquipment = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: locationKeys.all() }),
      queryClient.invalidateQueries({ queryKey: locationKeys.details() }),
      queryClient.invalidateQueries({ queryKey: equipmentKeys.details() }),
    ]);

  const invalidateAll = () =>
    Promise.all([invalidatePin(), invalidatePinLists()]);

  const invalidateAllIncludingLocations = () =>
    Promise.all([
      invalidatePin(),
      invalidatePinLists(),
      invalidateLocationsAndEquipment(),
    ]);

  // Query for pin details
  const queryResult = useQuery<Pin | null>({
    queryKey: pinKeys.detail(pinId),
    queryFn: async () => {
      const response = await api.get<{ data: Pin }>(`/pins/${pinId}`);
      return response.data;
    },
    enabled: !!pinId,
  });

  const { data: pin, isLoading, isFetching, refetch } = queryResult;

  // Follower mutations
  const updateFollowersMutation = useMutation({
    mutationFn: async ({
      pinId,
      followerIds,
      updateScope,
    }: UpdateFollowersParams) => {
      const response = await api.put<{ data: Pin }>(
        `/pins/${pinId}/followers`,
        {
          followerIds,
          updateScope,
        },
      );
      return response.data;
    },
    onSuccess: invalidateAll,
  });

  // Pin operations
  const updatePinMutation = useMutation({
    mutationFn: async ({ pinId, updateObject }: UpdatePinParams) => {
      const response = await api.patch<{ data: Pin }>(
        `/pins/${pinId}`,
        updateObject,
      );
      return response.data;
    },
    onSuccess: invalidateAllIncludingLocations,
  });

  const changeStatusMutation = useMutation({
    mutationFn: async ({ pinId, status, updateScope }: ChangeStatusParams) => {
      const response = await api.post<{ data: Pin }>(`/pins/${pinId}/status`, {
        status,
        updateScope,
      });
      return response.data;
    },
    onSuccess: invalidateAllIncludingLocations,
  });

  const reassignMutation = useMutation({
    mutationFn: async ({
      pinId,
      assigneeId,
      departmentId,
      updateScope,
    }: ReassignParams) => {
      const response = await api.post<{ data: Pin }>(`/pins/${pinId}/assign`, {
        assigneeId,
        departmentId,
        updateScope,
      });
      return response.data;
    },
    onSuccess: invalidateAllIncludingLocations,
  });

  const deletePinMutation = useMutation({
    mutationFn: async (pinId: string) => {
      await api.delete(`/pins/${pinId}`);
    },
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: pinKeys.detail(pinId) });
      invalidatePinLists();
      invalidateLocationsAndEquipment();
    },
  });

  const resolveMutation = useMutation({
    mutationFn: async ({
      pinId,
      noteContent,
      mediaIds,
      timeSpentMinutes,
    }: MarkCompleteParams) => {
      const response = await api.post<{ data: Pin }>(`/pins/${pinId}/resolve`, {
        noteContent,
        mediaIds: mediaIds || [],
        timeSpentMinutes,
      });
      return response.data;
    },
    onSuccess: invalidateAll,
  });

  const cancelInstanceMutation = useMutation({
    mutationFn: async ({ pinId, reason }: CancelInstanceParams) => {
      const response = await api.post<{ data: Pin }>(
        `/pins/${pinId}/cancel-instance`,
        {
          reason,
        },
      );
      return response.data;
    },
    onSuccess: () => {
      invalidateAll();
      queryClient.invalidateQueries({
        queryKey: pinKeys.recurringInstances(pinId),
      });
    },
  });

  const updateMediaMutation = useMutation({
    mutationFn: async ({ operation, mediaIds }: UpdateMediaParams) => {
      const response = await api.post<{ data: Pin }>(`/pins/${pinId}/media`, {
        operation,
        mediaIds,
      });
      return response.data;
    },
    onSuccess: invalidateAll,
  });

  // Utility functions
  const amIFollower = userId
    ? (pin?.followers?.some((f) => f.id === userId) ?? false)
    : false;

  return {
    ...queryResult,
    pin,
    isLoading,
    isFetching,
    refetch,
    // Follower mutations
    updateFollowers: updateFollowersMutation.mutateAsync,
    // Pin operations
    updatePin: updatePinMutation.mutateAsync,
    changeStatus: changeStatusMutation.mutateAsync,
    reassign: reassignMutation.mutateAsync,
    updateMedia: updateMediaMutation.mutateAsync,
    deletePin: deletePinMutation.mutateAsync,
    resolve: resolveMutation.mutateAsync,
    cancelInstance: cancelInstanceMutation.mutateAsync,
    // Loading states
    isUpdatingFollowers: updateFollowersMutation.isPending,
    isUpdatingPin: updatePinMutation.isPending,
    isChangingStatus: changeStatusMutation.isPending,
    isReassigning: reassignMutation.isPending,
    isUpdatingMedia: updateMediaMutation.isPending,
    isDeletingPin: deletePinMutation.isPending,
    isResolving: resolveMutation.isPending,
    isCancellingInstance: cancelInstanceMutation.isPending,
    // Utility functions
    amIFollower,
  };
}
