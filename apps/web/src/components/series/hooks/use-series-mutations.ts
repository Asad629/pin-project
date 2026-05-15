import { seriesService } from "@/lib/services/series";
import { pinKeys, seriesKeys } from "@pin/query-keys";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useSeriesMutations() {
  const queryClient = useQueryClient();

  const invalidateAll = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: seriesKeys.lists() }),
      queryClient.invalidateQueries({ queryKey: seriesKeys.timelines() }),
      queryClient.invalidateQueries({ queryKey: seriesKeys.details() }),
      queryClient.invalidateQueries({ queryKey: pinKeys.lists() }),
      queryClient.invalidateQueries({ queryKey: pinKeys.recurringInstances() }),
      queryClient.invalidateQueries({ queryKey: pinKeys.details() }),
    ]);

  const pauseSeriesMutation = useMutation({
    mutationFn: (recurrenceId: string) =>
      seriesService.pauseSeries(recurrenceId),
    onSuccess: invalidateAll,
  });

  const resumeSeriesMutation = useMutation({
    mutationFn: (recurrenceId: string) =>
      seriesService.resumeSeries(recurrenceId),
    onSuccess: invalidateAll,
  });

  return {
    pauseSeries: pauseSeriesMutation.mutateAsync,
    resumeSeries: resumeSeriesMutation.mutateAsync,
    isPausingSeries: pauseSeriesMutation.isPending,
    isResumingSeries: resumeSeriesMutation.isPending,
  };
}
