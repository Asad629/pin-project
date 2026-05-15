import { api } from "@/lib/api";
import type { IncidentReport } from "@pin/contracts/entities";
import type { CreateIncidentReportRequest } from "@pin/contracts/incidents";
import { incidentKeys } from "@pin/query-keys";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useIncidentDetails } from "./use-incident-details";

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

export function useIncidentReports(incidentId: string) {
  const queryClient = useQueryClient();

  const invalidateAll = () =>
    Promise.all([
      queryClient.invalidateQueries({
        queryKey: incidentKeys.detail(incidentId),
      }),
      queryClient.invalidateQueries({ queryKey: incidentKeys.lists() }),
      queryClient.invalidateQueries({ queryKey: incidentKeys.searches() }),
      queryClient.invalidateQueries({ queryKey: incidentKeys.maps() }),
    ]);

  const createReportMutation = useMutation({
    mutationFn: async ({ incidentId, data }: CreateReportParams) => {
      const response = await api.post<{ data: IncidentReport }>(
        `/incidents/${incidentId}/reports`,
        data,
      );
      return response.data;
    },
    onSuccess: invalidateAll,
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
  });

  const deleteReportMutation = useMutation({
    mutationFn: async ({ incidentId, reportId }: DeleteReportParams) => {
      await api.delete(`/incidents/${incidentId}/reports/${reportId}`);
    },
    onSuccess: invalidateAll,
  });

  return {
    createReport: createReportMutation.mutateAsync,
    updateReportItem: updateReportItemMutation.mutateAsync,
    deleteReport: deleteReportMutation.mutateAsync,
    isCreatingReport: createReportMutation.isPending,
    isUpdatingReportItem: updateReportItemMutation.isPending,
    isDeletingReport: deleteReportMutation.isPending,
  };
}

export function useIncidentReport(incidentId: string, reportId: string) {
  const { incident, reports, isLoading, isFetching } =
    useIncidentDetails(incidentId);

  const report = reports.find((r) => r.id === reportId) ?? null;
  const nextReportNumber =
    reports.reduce((m, r) => Math.max(m, r.reportNumber), 0) + 1;

  return {
    incident,
    report,
    reports,
    nextReportNumber,
    isLoading,
    isFetching,
  };
}
