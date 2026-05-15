import { api } from "@/lib/api";
import { useAuthStore } from "@/lib/stores/auth-store";
import type { Incident, IncidentReport } from "@pin/contracts/entities";
import type { CreateIncidentReportRequest } from "@pin/contracts/incidents";
import { incidentKeys } from "@pin/query-keys";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

interface UpdateIncidentParams {
  incidentId: string;
  updateObject: {
    title?: string;
    description?: string;
    coordinates?: string | null;
    levelId?: string;
    mappedinLocationId?: string;
    notes?: string | null;
    equipmentId?: string | null;
    [key: string]: unknown;
  };
}

interface CreateReportParams {
  incidentId: string;
  data: CreateIncidentReportRequest;
}

interface UpdateReportItemParams {
  incidentId: string;
  reportId: string;
  data: CreateIncidentReportRequest;
}

interface DeleteReportParams {
  incidentId: string;
  reportId: string;
}

interface ChangeStatusParams {
  incidentId: string;
  status: string;
}

interface CloseIncidentParams {
  incidentId: string;
  noteContent?: string;
  mediaIds?: string[];
  followerIds?: string[];
}

interface UpdateMediaParams {
  operation: "add" | "remove";
  mediaIds: string[];
}

interface UpdateFollowersParams {
  incidentId: string;
  followerIds: string[];
}

export function useIncidentDetails(incidentId: string) {
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const userId = user?.id ?? null;

  const invalidateIncident = () =>
    queryClient.invalidateQueries({
      queryKey: incidentKeys.detail(incidentId),
    });

  const invalidateIncidentLists = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: incidentKeys.lists() }),
      queryClient.invalidateQueries({ queryKey: incidentKeys.searches() }),
      queryClient.invalidateQueries({ queryKey: incidentKeys.maps() }),
    ]);

  const invalidateAll = () =>
    Promise.all([invalidateIncident(), invalidateIncidentLists()]);

  const onMutationError = (error: Error) => {
    toast.error(error.message || "Something went wrong");
  };

  const queryResult = useQuery<Incident | null>({
    queryKey: incidentKeys.detail(incidentId),
    queryFn: async () => {
      const response = await api.get<{ data: Incident }>(
        `/incidents/${incidentId}`,
      );
      return response.data;
    },
    enabled: !!incidentId,
  });

  const { data: incident, isLoading, isFetching, refetch } = queryResult;

  const updateIncidentMutation = useMutation({
    mutationFn: async ({ incidentId, updateObject }: UpdateIncidentParams) => {
      const response = await api.put<{ data: Incident }>(
        `/incidents/${incidentId}`,
        updateObject,
      );
      return response.data;
    },
    onSuccess: invalidateAll,
    onError: onMutationError,
  });

  const createReportMutation = useMutation({
    mutationFn: async ({ incidentId, data }: CreateReportParams) => {
      const response = await api.post<{ data: IncidentReport }>(
        `/incidents/${incidentId}/reports`,
        data,
      );
      return response.data;
    },
    onSuccess: invalidateAll,
    onError: onMutationError,
  });

  const updateReportItemMutation = useMutation({
    mutationFn: async ({
      incidentId,
      reportId,
      data,
    }: UpdateReportItemParams) => {
      const response = await api.put<{ data: IncidentReport }>(
        `/incidents/${incidentId}/reports/${reportId}`,
        data,
      );
      return response.data;
    },
    onSuccess: invalidateAll,
    onError: onMutationError,
  });

  const deleteReportMutation = useMutation({
    mutationFn: async ({ incidentId, reportId }: DeleteReportParams) => {
      await api.delete(`/incidents/${incidentId}/reports/${reportId}`);
    },
    onSuccess: invalidateAll,
    onError: onMutationError,
  });

  const changeStatusMutation = useMutation({
    mutationFn: async ({ incidentId, status }: ChangeStatusParams) => {
      const response = await api.put<{ data: Incident }>(
        `/incidents/${incidentId}/status`,
        { status },
      );
      return response.data;
    },
    onSuccess: invalidateAll,
    onError: onMutationError,
  });

  const closeIncidentMutation = useMutation({
    mutationFn: async ({
      incidentId,
      noteContent,
      mediaIds,
      followerIds,
    }: CloseIncidentParams) => {
      const response = await api.post<{ data: Incident }>(
        `/incidents/${incidentId}/close`,
        {
          noteContent: noteContent || "",
          mediaIds: mediaIds || [],
          followerIds,
        },
      );
      return response.data;
    },
    onSuccess: invalidateAll,
    onError: onMutationError,
  });

  const updateMediaMutation = useMutation({
    mutationFn: async ({ operation, mediaIds }: UpdateMediaParams) => {
      await api.post(`/incidents/${incidentId}/media`, {
        operation,
        mediaIds,
      });
    },
    onSuccess: invalidateAll,
    onError: onMutationError,
  });

  const updateFollowersMutation = useMutation({
    mutationFn: async ({ incidentId, followerIds }: UpdateFollowersParams) => {
      const response = await api.put<{ data: Incident }>(
        `/incidents/${incidentId}/followers`,
        { followerIds },
      );
      return response.data;
    },
    onSuccess: invalidateAll,
    onError: onMutationError,
  });

  const deleteIncidentMutation = useMutation({
    mutationFn: async (incidentId: string) => {
      await api.delete(`/incidents/${incidentId}`);
    },
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: incidentKeys.detail(incidentId) });
      invalidateIncidentLists();
    },
    onError: onMutationError,
  });

  const amIFollower = userId
    ? (incident?.followers?.some((f) => f.id === userId) ?? false)
    : false;

  return {
    ...queryResult,
    incident,
    reports: incident?.reports || [],
    isLoading,
    isFetching,
    refetch,
    updateIncident: updateIncidentMutation.mutateAsync,
    createReport: createReportMutation.mutateAsync,
    updateReportItem: updateReportItemMutation.mutateAsync,
    deleteReport: deleteReportMutation.mutateAsync,
    changeStatus: changeStatusMutation.mutateAsync,
    closeIncident: closeIncidentMutation.mutateAsync,
    updateMedia: updateMediaMutation.mutateAsync,
    updateFollowers: updateFollowersMutation.mutateAsync,
    deleteIncident: deleteIncidentMutation.mutateAsync,
    isUpdatingIncident: updateIncidentMutation.isPending,
    isCreatingReport: createReportMutation.isPending,
    isUpdatingReportItem: updateReportItemMutation.isPending,
    isDeletingReport: deleteReportMutation.isPending,
    isChangingStatus: changeStatusMutation.isPending,
    isClosingIncident: closeIncidentMutation.isPending,
    isUpdatingMedia: updateMediaMutation.isPending,
    isUpdatingFollowers: updateFollowersMutation.isPending,
    isDeletingIncident: deleteIncidentMutation.isPending,
    amIFollower,
  };
}
