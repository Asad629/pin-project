import { seriesKeys } from "@pin/query-keys";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { pauseSeriesById, resumeSeriesById } from "src/services/series";

const useSeriesMutations = () => {
  const queryClient = useQueryClient();

  const invalidateAll = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: seriesKeys.mobile.lists() }),
      queryClient.invalidateQueries({
        queryKey: seriesKeys.mobile.timelines(),
      }),
      queryClient.invalidateQueries({ queryKey: seriesKeys.mobile.details() }),
    ]);

  const pauseSeriesMutation = useMutation({
    mutationFn: async (recurrenceId: string) =>
      await pauseSeriesById(recurrenceId),
    onSuccess: invalidateAll,
  });

  const resumeSeriesMutation = useMutation({
    mutationFn: async (recurrenceId: string) =>
      await resumeSeriesById(recurrenceId),
    onSuccess: invalidateAll,
  });

  return {
    pauseSeries: pauseSeriesMutation.mutateAsync,
    resumeSeries: resumeSeriesMutation.mutateAsync,
    isPausingSeries: pauseSeriesMutation.isPending,
    isResumingSeries: resumeSeriesMutation.isPending,
  };
};

export default useSeriesMutations;
