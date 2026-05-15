import type { MediaOperation } from "@pin/contracts/common";
import type { Incident } from "@pin/contracts/entities";
import type {
  ChangeIncidentStatusRequest,
  CloseIncidentRequest,
  CreateIncidentReportRequest,
  UpdateIncidentReportItemRequest,
  UpdateIncidentReportRequest,
  UpdateIncidentRequest,
} from "@pin/contracts/incidents";
import { incidentKeys } from "@pin/query-keys";
import { useMutation } from "@tanstack/react-query";
import {
  changeIncidentStatus,
  closeIncident,
  createIncidentReport,
  deleteIncident,
  deleteIncidentReport,
  getIncidentDetails,
  updateIncident,
  updateIncidentFollowers,
  updateIncidentMedia,
  updateIncidentReport,
  updateIncidentReportItem,
} from "src/services/incidents";
import useEntityDetails from "../shared/useEntityDetails";
import { useInvalidation } from "../shared/useEntityMutation";

interface UpdateFollowersParams {
  incidentId: string;
  followerIds: string[];
}

const useIncidentDetails = (
  incidentId: string,
  _queryOptions: any = {},
  currentUserId: string | null = null,
) => {
  const { invalidateAll, invalidateLists } = useInvalidation({
    detailKey: incidentKeys.mobile.detail(incidentId),
    listKeys: [incidentKeys.lists(), incidentKeys.maps()],
  });

  const {
    data: incident,
    isLoading,
    isFetching,
    refetch,
    ...queryResult
  } = useEntityDetails<Incident>({
    queryKey: incidentKeys.mobile.details(),
    fetchFn: getIncidentDetails,
    id: incidentId,
  });

  const updateIncidentMutation = useMutation({
    mutationFn: ({
      incidentId,
      data,
    }: {
      incidentId: string;
      data: UpdateIncidentRequest;
    }) => updateIncident(incidentId, data),
    onSuccess: invalidateAll,
  });

  const updateReportMutation = useMutation({
    mutationFn: ({
      incidentId,
      data,
    }: {
      incidentId: string;
      data: UpdateIncidentReportRequest;
    }) => updateIncidentReport(incidentId, data),
    onSuccess: invalidateAll,
  });

  const createReportMutation = useMutation({
    mutationFn: ({
      incidentId,
      data,
    }: {
      incidentId: string;
      data: CreateIncidentReportRequest;
    }) => createIncidentReport(incidentId, data),
    onSuccess: invalidateAll,
  });

  const updateReportItemMutation = useMutation({
    mutationFn: ({
      incidentId,
      reportId,
      data,
    }: {
      incidentId: string;
      reportId: string;
      data: UpdateIncidentReportItemRequest;
    }) => updateIncidentReportItem(incidentId, reportId, data),
    onSuccess: invalidateAll,
  });

  const deleteReportMutation = useMutation({
    mutationFn: ({
      incidentId,
      reportId,
    }: {
      incidentId: string;
      reportId: string;
    }) => deleteIncidentReport(incidentId, reportId),
    onSuccess: invalidateAll,
  });

  const changeStatusMutation = useMutation({
    mutationFn: ({
      incidentId,
      data,
    }: {
      incidentId: string;
      data: ChangeIncidentStatusRequest;
    }) => changeIncidentStatus(incidentId, data),
    onSuccess: invalidateAll,
  });

  const closeMutation = useMutation({
    mutationFn: ({
      incidentId,
      data,
    }: {
      incidentId: string;
      data: CloseIncidentRequest;
    }) => closeIncident(incidentId, data),
    onSuccess: invalidateAll,
  });

  const updateFollowersMutation = useMutation({
    mutationFn: ({ incidentId, followerIds }: UpdateFollowersParams) =>
      updateIncidentFollowers(incidentId, followerIds),
    onSettled: invalidateAll,
  });

  const updateMediaMutation = useMutation({
    mutationFn: ({ operation, mediaIds }: MediaOperation) =>
      updateIncidentMedia(incidentId, operation, mediaIds),
    onSuccess: invalidateAll,
  });

  const deleteIncidentMutation = useMutation({
    mutationFn: (id: string) => deleteIncident(id),
    onSuccess: invalidateLists,
  });

  const amIFollower = currentUserId
    ? (incident?.followers?.some((f) => f.id === currentUserId) ?? false)
    : false;

  return {
    ...queryResult,
    incident,
    reports: incident?.reports || [],
    isLoading,
    isFetching,
    refetch,
    updateIncident: updateIncidentMutation.mutateAsync,
    updateReport: updateReportMutation.mutateAsync,
    createReport: createReportMutation.mutateAsync,
    updateReportItem: updateReportItemMutation.mutateAsync,
    deleteReport: deleteReportMutation.mutateAsync,
    changeStatus: changeStatusMutation.mutateAsync,
    closeIncident: closeMutation.mutateAsync,
    updateFollowers: updateFollowersMutation.mutateAsync,
    updateMedia: updateMediaMutation.mutateAsync,
    deleteIncident: deleteIncidentMutation.mutateAsync,
    isUpdatingIncident: updateIncidentMutation.isPending,
    isUpdatingReport: updateReportMutation.isPending,
    isCreatingReport: createReportMutation.isPending,
    isUpdatingReportItem: updateReportItemMutation.isPending,
    isDeletingReport: deleteReportMutation.isPending,
    isChangingStatus: changeStatusMutation.isPending,
    isClosing: closeMutation.isPending,
    isUpdatingFollowers: updateFollowersMutation.isPending,
    isUpdatingMedia: updateMediaMutation.isPending,
    isDeletingIncident: deleteIncidentMutation.isPending,
    amIFollower,
  };
};

export default useIncidentDetails;
