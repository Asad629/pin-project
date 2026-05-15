import { projectKeys } from "@pin/query-keys";
import { useQueryClient } from "@tanstack/react-query";

interface InvalidationConfig {
  detailKey: readonly unknown[];
  listKeys: readonly (readonly unknown[])[];
}

export function useInvalidation(config: InvalidationConfig) {
  const queryClient = useQueryClient();

  const invalidateDetail = () =>
    queryClient.invalidateQueries({ queryKey: config.detailKey });

  const invalidateLists = () =>
    Promise.all(
      config.listKeys.map((key) =>
        queryClient.invalidateQueries({ queryKey: key }),
      ),
    );

  const invalidateProjectPins = () => {
    Promise.all([
      queryClient.invalidateQueries({
        queryKey: projectKeys.mobile.pinsRoot(),
      }),
      queryClient.invalidateQueries({ queryKey: projectKeys.mobile.details() }),
      queryClient.invalidateQueries({
        queryKey: projectKeys.mobile.categories(),
      }),
    ]);
  };

  const invalidateAll = () =>
    Promise.all([
      invalidateDetail(),
      invalidateLists(),
      invalidateProjectPins(),
    ]);

  const removeDetail = () =>
    queryClient.removeQueries({ queryKey: config.detailKey });

  return {
    queryClient,
    invalidateDetail,
    invalidateLists,
    invalidateAll,
    removeDetail,
  };
}
