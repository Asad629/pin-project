import type { PinGroup } from "@pin/contracts/entities";
import type { UpdatePinGroupRequest } from "@pin/contracts/pins";
import { pinKeys } from "@pin/query-keys";
import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { useMemo } from "react";
import { toast } from "sonner-native";
import {
  addPinsToGroup,
  deletePinGroup,
  getPinGroup,
  removePinsFromGroup,
  updatePinGroup,
} from "src/services/pinGroups";

const PINS_PER_PAGE = 20;

interface UpdateGroupParams {
  title?: string;
  description?: string;
}

interface AddPinsParams {
  pinIds: string[];
  includeSeriesPins?: boolean;
}

interface RemovePinsParams {
  pinIds?: string[];
  recurrenceIds?: string[];
}

function usePinGroup(
  groupId: string,
  queryOptions: { enabled?: boolean } = {},
) {
  const queryClient = useQueryClient();

  const invalidateGroup = () =>
    queryClient.invalidateQueries({ queryKey: pinKeys.mobile.group(groupId) });

  const invalidateGroupsList = () =>
    queryClient.invalidateQueries({ queryKey: pinKeys.mobile.groups() });

  const invalidateAll = () =>
    Promise.all([invalidateGroup(), invalidateGroupsList()]);

  const {
    data,
    isLoading,
    isFetching,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery<PinGroup | null>({
    queryKey: pinKeys.mobile.group(groupId),
    queryFn: ({ pageParam = 0 }) =>
      getPinGroup(groupId, {
        limit: PINS_PER_PAGE,
        offset: pageParam as number,
      }),
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage) return undefined;
      const loadedCount = allPages.reduce(
        (sum, page) => sum + (page?.pins?.length ?? 0),
        0,
      );
      return loadedCount < (lastPage.totalPinCount ?? 0)
        ? loadedCount
        : undefined;
    },
    initialPageParam: 0,
    enabled: !!groupId && queryOptions.enabled !== false,
    staleTime: 2 * 60 * 1000,
  });

  const group = useMemo(() => {
    if (!data?.pages?.[0]) return null;
    const firstPage = data.pages[0];
    const allPins = data.pages.flatMap((page) => page?.pins ?? []);
    return { ...firstPage, pins: allPins };
  }, [data?.pages]);

  const updateGroupMutation = useMutation({
    mutationFn: async (data: UpdateGroupParams) => {
      const updateData: UpdatePinGroupRequest = {};
      if (data.title !== undefined) updateData.title = data.title;
      if (data.description !== undefined)
        updateData.description = data.description;
      return updatePinGroup(groupId, updateData);
    },
    onSuccess: () => {
      invalidateAll();
      queryClient.invalidateQueries({ queryKey: pinKeys.lists() });
    },
    onError: () => {
      toast.error("Failed to update group");
    },
  });

  const deleteGroupMutation = useMutation({
    mutationFn: async () => deletePinGroup(groupId),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: pinKeys.mobile.group(groupId) });
      invalidateGroupsList();
      queryClient.invalidateQueries({ queryKey: pinKeys.lists() });
    },
    onError: () => {
      toast.error("Failed to delete group");
    },
  });

  const addPinsMutation = useMutation({
    mutationFn: async ({ pinIds, includeSeriesPins }: AddPinsParams) =>
      addPinsToGroup(groupId, pinIds, { includeSeriesPins }),
    onSuccess: () => {
      invalidateAll();
      queryClient.invalidateQueries({ queryKey: pinKeys.lists() });
    },
    onError: () => {
      toast.error("Failed to add pins to group");
    },
  });

  const removePinsMutation = useMutation({
    mutationFn: async ({ pinIds, recurrenceIds }: RemovePinsParams) =>
      removePinsFromGroup(groupId, { pinIds, recurrenceIds }),
    onSuccess: () => {
      invalidateAll();
      queryClient.invalidateQueries({ queryKey: pinKeys.lists() });
    },
    onError: () => {
      toast.error("Failed to remove pins from group");
    },
  });

  return {
    group,
    isLoading,
    isFetching,
    refetch,
    fetchNextPage,
    hasNextPage: hasNextPage ?? false,
    isFetchingNextPage,
    updateGroup: updateGroupMutation.mutateAsync,
    deleteGroup: deleteGroupMutation.mutateAsync,
    addPins: addPinsMutation.mutateAsync,
    removePins: removePinsMutation.mutateAsync,
    isUpdating: updateGroupMutation.isPending,
    isDeleting: deleteGroupMutation.isPending,
    isAddingPins: addPinsMutation.isPending,
    isRemovingPins: removePinsMutation.isPending,
  };
}

export default usePinGroup;
