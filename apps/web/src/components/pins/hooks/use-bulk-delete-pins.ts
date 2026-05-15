import { api } from "@/lib/api";
import { pinKeys } from "@pin/query-keys";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useBulkDeletePins() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (pinIds: string[]) => {
      await api.post("/pins/bulk-delete", { pinIds });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: pinKeys.lists() });
      queryClient.invalidateQueries({ queryKey: pinKeys.maps() });
      queryClient.invalidateQueries({ queryKey: pinKeys.searches() });
    },
  });
}
