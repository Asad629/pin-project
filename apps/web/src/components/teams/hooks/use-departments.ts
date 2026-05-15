import { api } from "@/lib/api";
import {
  useCreateMutation,
  useDeleteMutation,
  useEntityDetails,
  useUpdateMutation,
} from "@/lib/hooks";
import type {
  CreateDepartmentRequest,
  UpdateDepartmentRequest,
} from "@pin/contracts/departments";
import type { Department, Equipment, Pin } from "@pin/contracts/entities";
import { departmentKeys } from "@pin/query-keys";
import { useQuery } from "@tanstack/react-query";

interface DepartmentListParams {
  q?: string;
  limit?: number;
  offset?: number;
}

interface DepartmentListResponse {
  data: Department[];
  meta: { totalCount: number };
}

export function useDepartments() {
  return useQuery({
    queryKey: departmentKeys.all(),
    queryFn: async () => {
      const response = await api.get<{ data: Department[] }>("/departments");
      return response.data || [];
    },
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    refetchOnReconnect: true,
  });
}

export function usePaginatedDepartments(params: DepartmentListParams) {
  const searchParams = new URLSearchParams();
  if (params.q?.trim()) searchParams.set("q", params.q.trim());
  searchParams.set("limit", String(params.limit ?? 20));
  searchParams.set("offset", String(params.offset ?? 0));

  const qs = searchParams.toString();

  return useQuery({
    queryKey: departmentKeys.list(params),
    queryFn: async () => {
      return api.get<DepartmentListResponse>(`/departments?${qs}`);
    },
  });
}

export function useTeamDetails(id: string) {
  return useEntityDetails<Department>(departmentKeys.all(), "/departments", id);
}

export function useTeamPins(departmentId: string, page = 0, pageSize = 25) {
  return useQuery({
    queryKey: departmentKeys.pins(departmentId, page, pageSize),
    queryFn: () =>
      api.get<{ data: Pin[]; meta: { totalCount: number } }>(
        `/departments/${departmentId}/pins?limit=${pageSize}&offset=${page * pageSize}`,
      ),
    enabled: !!departmentId,
  });
}

export function useTeamEquipment(
  departmentId: string,
  page = 0,
  pageSize = 25,
) {
  return useQuery({
    queryKey: departmentKeys.equipment(departmentId, page, pageSize),
    queryFn: () =>
      api.get<{ data: Equipment[]; meta: { totalCount: number } }>(
        `/departments/${departmentId}/equipment?limit=${pageSize}&offset=${page * pageSize}`,
      ),
    enabled: !!departmentId,
  });
}

export function useCreateDepartment() {
  return useCreateMutation<CreateDepartmentRequest, Department>(
    "/departments",
    {
      invalidateKeys: [departmentKeys.all()],
      entityName: "Team",
    },
  );
}

export function useUpdateDepartment() {
  return useUpdateMutation<UpdateDepartmentRequest, Department>(
    "/departments",
    {
      invalidateKeys: [departmentKeys.all()],
      entityName: "Team",
    },
  );
}

export function useDeleteDepartment() {
  return useDeleteMutation("/departments", {
    invalidateKeys: [departmentKeys.all()],
    entityName: "Team",
  });
}
