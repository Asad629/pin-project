import { useAlert } from "@/hooks/use-alert";
import { api } from "@/lib/api";
import type {
  CreateTenantRequest,
  UpdateTenantRequest,
} from "@pin/contracts/tenants";
import { tenantManagementKeys } from "@pin/query-keys";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useOrganizations() {
  return useQuery({
    queryKey: tenantManagementKeys.organizations(),
    queryFn: async () => {
      const response = await api.getTenants();
      return response.data || [];
    },
    staleTime: 60 * 1000,
  });
}

export function useCreateOrganization() {
  const queryClient = useQueryClient();
  const { showAlert } = useAlert();

  return useMutation({
    mutationFn: async (data: CreateTenantRequest) => {
      const response = await api.createTenant(data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: tenantManagementKeys.organizations(),
      });
      showAlert("Organization created successfully");
    },
    onError: (error: Error) => {
      showAlert(error.message, "destructive");
    },
  });
}

export function useOrganization(id: string | undefined) {
  return useQuery({
    queryKey: tenantManagementKeys.organization(id),
    queryFn: async () => {
      if (!id) return null;
      const response = await api.getTenant(id);
      return response.data || null;
    },
    enabled: !!id,
    staleTime: 30 * 1000,
  });
}

export function useUpdateOrganization() {
  const queryClient = useQueryClient();
  const { showAlert } = useAlert();

  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: UpdateTenantRequest;
    }) => {
      const response = await api.updateTenant(id, data);
      return response.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: tenantManagementKeys.organizations(),
      });
      queryClient.invalidateQueries({
        queryKey: tenantManagementKeys.organization(variables.id),
      });
      showAlert("Organization updated successfully");
    },
    onError: (error: Error) => {
      showAlert(error.message, "destructive");
    },
  });
}
