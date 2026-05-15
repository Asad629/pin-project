import type { PinGroupListResponse } from "@pin/contracts/entities";
import type { CreatePinGroupRequest } from "@pin/contracts/pins";
import { pinKeys } from "@pin/query-keys";
import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { useMemo } from "react";
import { toast } from "sonner-native";
import {
  addPinsToGroup,
  createPinGroup,
  deletePinGroup,
  listPinGroups,
  removePinsFromGroup,
  setRecurrenceGroup,
} from "src/services/pinGroups";

const GROUPS_PER_PAGE = 20;

interface UsePinGroupsOptions {
  enabled?: boolean;
  search?: string;
}

interface AddPinsToGroupParams {
  groupId: string;
  pinIds: string[];
  includeSeriesPins?: boolean;
}

function usePinGroups(options: UsePinGroupsOptions = {}) {
  const { enabled = true, search } = options;
  const queryClient = useQueryClient();

  const invalidateGroups = () =>
    queryClient.invalidateQueries({ queryKey: pinKeys.mobile.groups() });
  const invalidatePins = () =>
    queryClient.invalidateQueries({ queryKey: pinKeys.lists() });
  const invalidateAll = () =>
    Promise.all([invalidateGroups(), invalidatePins()]);

  const {
    data,
    isLoading,
    isFetching,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery<PinGroupListResponse>({
    queryKey: pinKeys.mobile.groupsList(search),
    queryFn: ({ pageParam = 0 }) =>
      listPinGroups({
        search,
        limit: GROUPS_PER_PAGE,
        offset: pageParam as number,
      }),
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage?.data) return undefined;
      const loadedCount = allPages.reduce(
        (sum, page) => sum + (page.data?.length ?? 0),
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

  const pinGroups = useMemo(() => {
    const allGroups = data?.pages.flatMap((page) => page.data ?? []) ?? [];
    const seen = new Set<string>();
    return allGroups.filter((group) => {
      if (seen.has(group.id)) return false;
      seen.add(group.id);
      return true;
    });
  }, [data?.pages]);
  const totalCount = data?.pages[0]?.meta.totalCount ?? 0;

  const createGroupMutation = useMutation({
    mutationFn: (data: CreatePinGroupRequest) => createPinGroup(data),
    onSuccess: () => {
      invalidateAll();
    },
    onError: () => {
      toast.error("Failed to create group");
    },
  });

  const addPinsToGroupMutation = useMutation({
    mutationFn: ({
      groupId,
      pinIds,
      includeSeriesPins,
    }: AddPinsToGroupParams) =>
      addPinsToGroup(groupId, pinIds, { includeSeriesPins }),
    onSuccess: (_data, variables) => {
      invalidateAll();
      queryClient.invalidateQueries({
        queryKey: pinKeys.mobile.group(variables.groupId),
      });
    },
    onError: () => {
      toast.error("Failed to add pins to group");
    },
  });

  const deleteGroupMutation = useMutation({
    mutationFn: (groupId: string) => deletePinGroup(groupId),
    onSuccess: () => {
      invalidateGroups();
    },
    onError: () => {
      toast.error("Failed to delete group");
    },
  });

  const setPinGroupMutation = useMutation({
    mutationFn: async (vars: {
      pinId: string;
      groupId: string | null;
      currentGroupId: string | null;
    }) => {
      const { pinId, groupId, currentGroupId } = vars;

      const result =
        groupId === null && currentGroupId
          ? await removePinsFromGroup(currentGroupId, { pinIds: [pinId] })
          : groupId && (await addPinsToGroup(groupId, [pinId]));

      await Promise.all(
        [
          invalidateAll(),
          queryClient.invalidateQueries({
            queryKey: pinKeys.mobile.detail(pinId),
          }),
          groupId &&
            queryClient.invalidateQueries({
              queryKey: pinKeys.mobile.group(groupId),
            }),
          currentGroupId &&
            queryClient.invalidateQueries({
              queryKey: pinKeys.mobile.group(currentGroupId),
            }),
        ].filter(Boolean),
      );

      return result;
    },
    onError: () => toast.error("Failed to update group"),
  });

  const setRecurrenceGroupMutation = useMutation({
    mutationFn: async (vars: {
      recurrenceId: string;
      groupId: string | null;
      pinId?: string;
    }) => {
      const { recurrenceId, groupId, pinId } = vars;
      const result = await setRecurrenceGroup(recurrenceId, groupId);

      await Promise.all(
        [
          invalidateAll(),
          pinId &&
            queryClient.invalidateQueries({
              queryKey: pinKeys.mobile.detail(pinId),
            }),
          groupId &&
            queryClient.invalidateQueries({
              queryKey: pinKeys.mobile.group(groupId),
            }),
        ].filter(Boolean),
      );

      return result;
    },
    onError: () => toast.error("Failed to update group"),
  });

  return {
    pinGroups,
    totalCount,
    isLoading,
    isFetching,
    refetch,
    fetchNextPage,
    hasNextPage: hasNextPage ?? false,
    isFetchingNextPage,
    createGroup: createGroupMutation.mutateAsync,
    addPinsToGroup: addPinsToGroupMutation.mutateAsync,
    deleteGroup: deleteGroupMutation.mutateAsync,
    setPinGroup: setPinGroupMutation.mutateAsync,
    setRecurrenceGroup: setRecurrenceGroupMutation.mutateAsync,
    isCreatingGroup: createGroupMutation.isPending,
    isAddingPins: addPinsToGroupMutation.isPending,
    isDeletingGroup: deleteGroupMutation.isPending,
    isSettingPinGroup: setPinGroupMutation.isPending,
    isSettingRecurrenceGroup: setRecurrenceGroupMutation.isPending,
  };
}

export default usePinGroups;
