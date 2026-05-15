import { api } from "@/lib/api";
import type { UserRole } from "@pin/contracts/entities";
import type {
  CreateRoleRequest,
  UpdateRoleRequest,
} from "@pin/contracts/roles";
import { roleKeys, userKeys } from "@pin/query-keys";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useRoles() {
  return useQuery({
    queryKey: roleKeys.all(),
    queryFn: async () => {
      const response = await api.get<{ data: UserRole[] }>("/roles");
      return response.data || [];
    },
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    refetchOnReconnect: true,
  });
}

export function useCreateRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreateRoleRequest) => {
      const response = await api.post<{ data: UserRole }>("/roles", data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: roleKeys.all() });
      queryClient.invalidateQueries({ queryKey: userKeys.all() });
    },
  });
}

export function useUpdateRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: UpdateRoleRequest;
    }) => {
      const response = await api.put<{ data: UserRole }>(`/roles/${id}`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: roleKeys.all() });
      queryClient.invalidateQueries({ queryKey: userKeys.all() });
    },
  });
}

export function useDeleteRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/roles/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: roleKeys.all() });
    },
  });
}
