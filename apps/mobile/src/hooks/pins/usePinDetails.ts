import type { MediaOperation } from "@pin/contracts/common";
import type { Pin } from "@pin/contracts/entities";
import type { UpdatePinRequest } from "@pin/contracts/pins";
import {
  equipmentKeys,
  locationKeys,
  pinKeys,
  projectKeys,
} from "@pin/query-keys";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  cancelInstance,
  changePinStatus,
  convertToIncident,
  deletePin,
  getPinDetails,
  reassignPin,
  resolvePin,
  updateFollowers,
  updatePin,
  updatePinMedia,
} from "services";
import { addPinsToProject, removePinsFromProject } from "src/services/projects";
import { useUserProfile } from "src/stores";
import useEntityDetails from "../shared/useEntityDetails";
import { useInvalidation } from "../shared/useEntityMutation";

interface UpdatePinParams {
  pinId: string;
  updateObject: UpdatePinRequest;
}

interface UpdateFollowersParams {
  pinId: string;
  followerIds: string[];
  updateScope?: "this_instance" | "this_and_future";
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

interface ResolveParams {
  pinId: string;
  noteContent: string;
  mediaIds?: string[];
  timeSpentMinutes?: number;
  followerIds?: string[];
}

interface CancelInstanceParams {
  pinId: string;
  reason?: string;
}

interface ConvertToIncidentParams {
  pinId: string;
  incidentType: string;
  incidentSubcategory?: string;
  followerIds: string[];
}

const usePinDetails = (
  pinId: string,
  _queryOptions: any = {},
  currentUserId: string | null = null,
) => {
  const queryClient = useQueryClient();
  const userProfile = useUserProfile();

  const { invalidateAll, invalidateDetail, invalidateLists, removeDetail } =
    useInvalidation({
      detailKey: pinKeys.mobile.detail(pinId),
      listKeys: [pinKeys.maps(), pinKeys.lists()],
    });

  const invalidateLocationsAndEquipment = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: locationKeys.all() }),
      queryClient.invalidateQueries({
        queryKey: locationKeys.mobile.details(),
      }),
      queryClient.invalidateQueries({
        queryKey: equipmentKeys.mobile.details(),
      }),
    ]);

  const invalidateAllIncludingLocations = () =>
    Promise.all([invalidateAll(), invalidateLocationsAndEquipment()]);

  const invalidateAllIncludingProjects = () =>
    Promise.all([
      invalidateAll(),
      queryClient.invalidateQueries({ queryKey: projectKeys.all() }),
      queryClient.invalidateQueries({ queryKey: projectKeys.mobile.details() }),
      queryClient.invalidateQueries({
        queryKey: projectKeys.mobile.pinsRoot(),
      }),
    ]);

  const {
    data: pin,
    isLoading,
    isFetching,
    refetch,
    ...queryResult
  } = useEntityDetails<Pin>({
    queryKey: pinKeys.mobile.details(),
    fetchFn: getPinDetails,
    id: pinId,
  });

  const updateFollowersMutation = useMutation({
    mutationFn: async ({
      pinId,
      followerIds,
      updateScope,
    }: UpdateFollowersParams) =>
      await updateFollowers(pinId, followerIds, updateScope),
    onMutate: async ({ followerIds: newFollowerIds }) => {
      await queryClient.cancelQueries({
        queryKey: pinKeys.mobile.detail(pinId),
      });
      const previousPin = queryClient.getQueryData<Pin>(
        pinKeys.mobile.detail(pinId),
      );

      if (previousPin && userProfile) {
        queryClient.setQueryData<Pin>(pinKeys.mobile.detail(pinId), (old) => {
          if (!old) return old;
          const currentFollowers = old.followers || [];
          const followersWithoutUser = currentFollowers.filter(
            (f) => f.id !== userProfile.id,
          );
          const updatedFollowers = newFollowerIds.includes(userProfile.id)
            ? [...followersWithoutUser, userProfile]
            : followersWithoutUser;
          return { ...old, followers: updatedFollowers };
        });
      }

      return { previousPin };
    },
    onError: (_error, _variables, context) => {
      if (context?.previousPin) {
        queryClient.setQueryData(
          pinKeys.mobile.detail(pinId),
          context.previousPin,
        );
      }
    },
    onSettled: invalidateAll,
  });

  const updatePinMutation = useMutation({
    mutationFn: async ({ pinId, updateObject }: UpdatePinParams) =>
      await updatePin(pinId, updateObject),
    onSuccess: invalidateAllIncludingLocations,
  });

  const changeStatusMutation = useMutation({
    mutationFn: async ({ pinId, status, updateScope }: ChangeStatusParams) =>
      await changePinStatus(pinId, status, updateScope),
    onSuccess: invalidateAllIncludingLocations,
  });

  const reassignMutation = useMutation({
    mutationFn: async ({
      pinId,
      assigneeId,
      departmentId,
      updateScope,
    }: ReassignParams) =>
      await reassignPin(pinId, assigneeId, departmentId, updateScope),
    onSuccess: invalidateAllIncludingLocations,
  });

  const resolveMutation = useMutation({
    mutationFn: async ({
      pinId,
      noteContent,
      mediaIds,
      timeSpentMinutes,
      followerIds,
    }: ResolveParams) =>
      await resolvePin(
        pinId,
        noteContent,
        mediaIds || [],
        timeSpentMinutes,
        followerIds,
      ),
    onSuccess: invalidateAll,
  });

  const deletePinMutation = useMutation({
    mutationFn: async (pinId: string) => await deletePin(pinId),
    onSuccess: () => {
      removeDetail();
      invalidateLists();
      invalidateLocationsAndEquipment();
    },
  });

  const cancelInstanceMutation = useMutation({
    mutationFn: async ({ pinId, reason }: CancelInstanceParams) =>
      await cancelInstance(pinId, reason),
    onSuccess: invalidateAll,
  });

  const convertToIncidentMutation = useMutation({
    mutationFn: async ({
      pinId,
      incidentType,
      incidentSubcategory,
      followerIds,
    }: ConvertToIncidentParams) =>
      await convertToIncident(
        pinId,
        incidentType,
        followerIds,
        incidentSubcategory,
      ),
    onSuccess: invalidateAll,
  });

  const updateMediaMutation = useMutation({
    mutationFn: async ({ operation, mediaIds }: MediaOperation) =>
      await updatePinMedia(pinId, operation, mediaIds),
    onSuccess: invalidateDetail,
  });

  const addToProjectMutation = useMutation({
    mutationFn: async (projectId: string) =>
      addPinsToProject(projectId, [pinId]),
    onSuccess: invalidateAllIncludingProjects,
  });

  const removeFromProjectMutation = useMutation({
    mutationFn: async (projectId: string) =>
      removePinsFromProject(projectId, [pinId]),
    onSuccess: invalidateAllIncludingProjects,
  });

  const amIFollower = currentUserId
    ? (pin?.followers?.some((f: any) => f.id === currentUserId) ?? false)
    : false;

  return {
    ...queryResult,
    pin,
    isLoading,
    isFetching,
    refetch,
    updateFollowers: updateFollowersMutation.mutateAsync,
    updatePin: updatePinMutation.mutateAsync,
    changeStatus: changeStatusMutation.mutateAsync,
    reassign: reassignMutation.mutateAsync,
    resolve: resolveMutation.mutateAsync,
    updateMedia: updateMediaMutation.mutateAsync,
    deletePin: deletePinMutation.mutateAsync,
    cancelInstance: cancelInstanceMutation.mutateAsync,
    convertToIncident: convertToIncidentMutation.mutateAsync,
    isUpdatingFollowers: updateFollowersMutation.isPending,
    isUpdatingPin: updatePinMutation.isPending,
    isChangingStatus: changeStatusMutation.isPending,
    isReassigning: reassignMutation.isPending,
    isResolving: resolveMutation.isPending,
    isUpdatingMedia: updateMediaMutation.isPending,
    isDeletingPin: deletePinMutation.isPending,
    isCancellingInstance: cancelInstanceMutation.isPending,
    isConvertingToIncident: convertToIncidentMutation.isPending,
    addToProject: addToProjectMutation.mutateAsync,
    removeFromProject: removeFromProjectMutation.mutateAsync,
    isUpdatingProject:
      addToProjectMutation.isPending || removeFromProjectMutation.isPending,
    amIFollower,
  };
};

export default usePinDetails;
