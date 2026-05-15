import { seriesService } from "@/lib/services/series";
import type { RecurringSeries } from "@pin/contracts/entities";
import type {
  CloneSeriesRequest,
  DeleteSeriesRequest,
  EndSeriesRequest,
  UpdateSeriesScheduleRequest,
  UpdateSeriesTemplateRequest,
} from "@pin/contracts/series";
import { pinKeys, seriesKeys } from "@pin/query-keys";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useSeriesDetails(recurrenceId: string) {
  const queryClient = useQueryClient();

  const invalidateAll = () =>
    Promise.all([
      queryClient.invalidateQueries({
        queryKey: seriesKeys.detail(recurrenceId),
      }),
      queryClient.invalidateQueries({ queryKey: seriesKeys.lists() }),
      queryClient.invalidateQueries({ queryKey: seriesKeys.timelines() }),
      queryClient.invalidateQueries({ queryKey: pinKeys.lists() }),
      queryClient.invalidateQueries({ queryKey: pinKeys.recurringInstances() }),
      queryClient.invalidateQueries({ queryKey: pinKeys.details() }),
    ]);

  const queryResult = useQuery<RecurringSeries | null>({
    queryKey: seriesKeys.detail(recurrenceId),
    queryFn: async () => {
      const response = await seriesService.getSeriesDetails(recurrenceId);
      return response.data;
    },
    enabled: !!recurrenceId,
  });

  const endSeriesMutation = useMutation({
    mutationFn: (body: EndSeriesRequest) =>
      seriesService.endSeries(recurrenceId, body),
    onSuccess: invalidateAll,
  });

  const updateScheduleMutation = useMutation({
    mutationFn: (body: UpdateSeriesScheduleRequest) =>
      seriesService.updateSeriesSchedule(recurrenceId, body),
    onSuccess: invalidateAll,
  });

  const cloneSeriesMutation = useMutation({
    mutationFn: (body: CloneSeriesRequest) =>
      seriesService.cloneSeries(recurrenceId, body),
    onSuccess: invalidateAll,
  });

  const updateTemplateMutation = useMutation({
    mutationFn: (body: UpdateSeriesTemplateRequest) =>
      seriesService.updateSeriesTemplate(recurrenceId, body),
    onSuccess: invalidateAll,
  });

  const setGroupMutation = useMutation({
    mutationFn: (groupId: string | null) =>
      seriesService.setSeriesGroup(recurrenceId, groupId),
    onSuccess: invalidateAll,
  });

  const pauseSeriesMutation = useMutation({
    mutationFn: () => seriesService.pauseSeries(recurrenceId),
    onSuccess: invalidateAll,
  });

  const resumeSeriesMutation = useMutation({
    mutationFn: () => seriesService.resumeSeries(recurrenceId),
    onSuccess: invalidateAll,
  });

  const deleteSeriesMutation = useMutation({
    mutationFn: (body: DeleteSeriesRequest) =>
      seriesService.deleteSeries(recurrenceId, body),
    onSuccess: invalidateAll,
  });

  return {
    ...queryResult,
    series: queryResult.data,
    endSeries: endSeriesMutation.mutateAsync,
    updateSchedule: updateScheduleMutation.mutateAsync,
    cloneSeries: cloneSeriesMutation.mutateAsync,
    updateTemplate: updateTemplateMutation.mutateAsync,
    setGroup: setGroupMutation.mutate,
    pauseSeries: pauseSeriesMutation.mutateAsync,
    resumeSeries: resumeSeriesMutation.mutateAsync,
    isEndingSeries: endSeriesMutation.isPending,
    isUpdatingSchedule: updateScheduleMutation.isPending,
    isCloningSerues: cloneSeriesMutation.isPending,
    isUpdatingTemplate: updateTemplateMutation.isPending,
    isSettingGroup: setGroupMutation.isPending,
    deleteSeries: deleteSeriesMutation.mutateAsync,
    isPausingSeries: pauseSeriesMutation.isPending,
    isResumingSeries: resumeSeriesMutation.isPending,
    isDeletingSeries: deleteSeriesMutation.isPending,
  };
}
