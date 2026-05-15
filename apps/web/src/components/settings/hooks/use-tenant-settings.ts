import { api } from "@/lib/api";
import { settingsKeys } from "@pin/query-keys";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

interface TenantSettings {
  id: string;
  showDispatchCallOption: boolean;
  dispatchPhoneNumber: string | null;
  defaultQrDepartmentId: string | null;
}

export function useTenantSettings() {
  return useQuery<TenantSettings>({
    queryKey: settingsKeys.tenant(),
    queryFn: async () => {
      const res = await api.get<{ data: TenantSettings }>("/settings/tenant");
      return res.data;
    },
  });
}

export function useUpdateTenantSettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: Partial<Omit<TenantSettings, "id">>) => {
      const res = await api.put<{ data: TenantSettings }>(
        "/settings/tenant",
        data,
      );
      return res.data;
    },
    onSuccess: (updatedSettings) => {
      queryClient.setQueryData(settingsKeys.tenant(), updatedSettings);
      queryClient.invalidateQueries({ queryKey: settingsKeys.tenant() });
      toast.success("Settings saved");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to save settings");
    },
  });
}
