import type { RecurringSeries } from "@pin/contracts/entities";
import type {
  SeriesEndType,
  UpdateSeriesTemplateRequest,
} from "@pin/contracts/series";
import { seriesKeys } from "@pin/query-keys";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  endSeriesById,
  getSeriesDetails,
  updateSeriesTemplate,
} from "src/services/series";

interface UpdateTemplateParams {
  recurrenceId: string;
  data: UpdateSeriesTemplateRequest;
}

interface EndSeriesParams {
  recurrenceId: string;
  endType?: SeriesEndType;
  endDate?: string;
  occurrencesCount?: number;
}

const useSeriesDetails = (seriesId: string) => {
  const queryClient = useQueryClient();

  const invalidateSeries = () =>
    queryClient.invalidateQueries({
      queryKey: seriesKeys.mobile.detail(seriesId),
    });
  const invalidateSeriesLists = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: seriesKeys.mobile.lists() }),
      queryClient.invalidateQueries({
        queryKey: seriesKeys.mobile.timelines(),
      }),
    ]);
  const invalidateAll = () =>
    Promise.all([invalidateSeries(), invalidateSeriesLists()]);

  const {
    data: series,
    isLoading,
    isFetching,
    refetch,
    ...queryResult
  } = useQuery<RecurringSeries | null>({
    queryKey: seriesKeys.mobile.detail(seriesId),
    queryFn: () => getSeriesDetails(seriesId),
    enabled: !!seriesId,
  });

  const updateTemplateMutation = useMutation({
    mutationFn: async ({ recurrenceId, data }: UpdateTemplateParams) =>
      await updateSeriesTemplate(recurrenceId, data),
    onSuccess: (updated) => {
      queryClient.setQueryData(seriesKeys.mobile.detail(seriesId), updated);
      invalidateAll();
    },
  });

  const endSeriesMutation = useMutation({
    mutationFn: async ({
      recurrenceId,
      endType,
      endDate,
      occurrencesCount,
    }: EndSeriesParams) =>
      await endSeriesById(recurrenceId, endType, endDate, occurrencesCount),
    onSuccess: invalidateAll,
  });

  return {
    ...queryResult,
    series,
    isLoading,
    isFetching,
    refetch,
    updateTemplate: updateTemplateMutation.mutateAsync,
    endSeries: endSeriesMutation.mutateAsync,
    isUpdatingTemplate: updateTemplateMutation.isPending,
    isEndingSeries: endSeriesMutation.isPending,
  };
};

export default useSeriesDetails;
