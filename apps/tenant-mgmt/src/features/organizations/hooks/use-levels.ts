import { useAlert } from "@/hooks/use-alert";
import { api } from "@/lib/api";
import { tenantManagementKeys } from "@pin/query-keys";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useSyncLevels() {
  const queryClient = useQueryClient();
  const { showAlert } = useAlert();

  return useMutation({
    mutationFn: async (tenantId: string) => {
      const response = await api.syncLevels(tenantId);
      return response.data;
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({
        queryKey: tenantManagementKeys.organizations(),
      });
      showAlert(result.message || "Levels synced successfully");
    },
    onError: (error: Error) => {
      showAlert(error.message, "destructive");
    },
  });
}
