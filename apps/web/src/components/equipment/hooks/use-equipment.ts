import { useAlert } from "@/hooks/use-alert";
import { api } from "@/lib/api";
import {
  useCreateMutation,
  useDeleteMutation,
  useEntityDetails,
  useUpdateMutation,
} from "@/lib/hooks";
import type {
  Equipment,
  EquipmentFilters,
  EquipmentListResponse,
  EquipmentType,
  EquipmentTypeListResponse,
  Manufacturer,
  ManufacturerListResponse,
  PaginatedEquipmentFilters,
} from "@pin/contracts/entities";
import type {
  CreateEquipmentRequest,
  CreateEquipmentTypeRequest,
  CreateManufacturerRequest,
  UpdateEquipmentTypeRequest,
  UpdateManufacturerRequest,
} from "@pin/contracts/equipment";
import { equipmentKeys } from "@pin/query-keys";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

interface ReferenceListParams {
  q?: string;
  limit: number;
  offset: number;
}

function buildReferenceListParams(params: ReferenceListParams) {
  const searchParams = new URLSearchParams({
    limit: String(params.limit),
    offset: String(params.offset),
  });

  const q = params.q?.trim();
  if (q) searchParams.set("q", q);

  return searchParams;
}

export function useEquipmentTypes() {
  return useQuery({
    queryKey: equipmentKeys.types(),
    queryFn: async () => {
      const response = await api.get<{ data: EquipmentType[] }>(
        "/equipment/types",
      );
      return response.data || [];
    },
    refetchOnMount: true,
    refetchOnWindowFocus: true,
  });
}

export function usePaginatedEquipmentTypes(params: ReferenceListParams) {
  return useQuery({
    queryKey: equipmentKeys.types(params),
    queryFn: async () => {
      const searchParams = buildReferenceListParams(params);
      return api.get<EquipmentTypeListResponse>(
        `/equipment/types?${searchParams.toString()}`,
      );
    },
  });
}

export function useCreateEquipmentType() {
  return useCreateMutation<CreateEquipmentTypeRequest, EquipmentType>(
    "/equipment/types",
    {
      invalidateKeys: [equipmentKeys.types()],
      entityName: "Equipment type",
    },
  );
}

export function useUpdateEquipmentType() {
  return useUpdateMutation<UpdateEquipmentTypeRequest, EquipmentType>(
    "/equipment/types",
    {
      invalidateKeys: [equipmentKeys.types()],
      extraInvalidateKeys: (variables) => [equipmentKeys.type(variables.id)],
      entityName: "Equipment type",
    },
  );
}

export function useDeleteEquipmentType() {
  return useDeleteMutation("/equipment/types", {
    invalidateKeys: [equipmentKeys.types()],
    entityName: "Equipment type",
  });
}

export function useManufacturers() {
  return useQuery({
    queryKey: equipmentKeys.manufacturers(),
    queryFn: async () => {
      const response = await api.get<{ data: Manufacturer[] }>(
        "/equipment/manufacturers",
      );
      return response.data || [];
    },
    refetchOnMount: true,
    refetchOnWindowFocus: true,
  });
}

export function usePaginatedManufacturers(params: ReferenceListParams) {
  return useQuery({
    queryKey: equipmentKeys.manufacturers(params),
    queryFn: async () => {
      const searchParams = buildReferenceListParams(params);
      return api.get<ManufacturerListResponse>(
        `/equipment/manufacturers?${searchParams.toString()}`,
      );
    },
  });
}

export function useCreateManufacturer() {
  return useCreateMutation<CreateManufacturerRequest, Manufacturer>(
    "/equipment/manufacturers",
    {
      invalidateKeys: [equipmentKeys.manufacturers()],
      entityName: "Manufacturer",
    },
  );
}

export function useUpdateManufacturer() {
  return useUpdateMutation<UpdateManufacturerRequest, Manufacturer>(
    "/equipment/manufacturers",
    {
      invalidateKeys: [equipmentKeys.manufacturers()],
      extraInvalidateKeys: (variables) => [
        equipmentKeys.manufacturer(variables.id),
      ],
      entityName: "Manufacturer",
    },
  );
}

export function useDeleteManufacturer() {
  return useDeleteMutation("/equipment/manufacturers", {
    invalidateKeys: [equipmentKeys.manufacturers()],
    entityName: "Manufacturer",
  });
}

export function useEquipment(departmentIds?: string[]) {
  return useQuery({
    queryKey: equipmentKeys.byDepartment(departmentIds?.join(",")),
    queryFn: async () => {
      const params =
        departmentIds && departmentIds.length > 0
          ? `?departmentIds=${departmentIds.join(",")}`
          : "";
      const response = await api.get<{ data: Equipment[] }>(
        `/equipment${params}`,
      );
      return response.data || [];
    },
  });
}

function buildEquipmentFilterParams(
  filters: EquipmentFilters | PaginatedEquipmentFilters,
): URLSearchParams {
  const params = new URLSearchParams();

  if (filters.condition) params.set("condition", filters.condition);
  if (filters.equipmentTypeId)
    params.set("equipmentTypeId", filters.equipmentTypeId);
  if (filters.departmentIds?.length) {
    params.set("departmentIds", filters.departmentIds.join(","));
  }
  if (filters.building) params.set("building", filters.building);
  if (filters.levelId) params.set("levelId", filters.levelId);
  if (filters.locationId) params.set("locationId", filters.locationId);
  if (filters.endOfLifeYear)
    params.set("endOfLifeYear", String(filters.endOfLifeYear));

  if ("limit" in filters && filters.limit !== undefined) {
    params.set("limit", String(filters.limit));
  }
  if ("offset" in filters && filters.offset !== undefined) {
    params.set("offset", String(filters.offset));
  }

  return params;
}

export function useEquipmentList(filters?: Partial<PaginatedEquipmentFilters>) {
  const effectiveFilters: PaginatedEquipmentFilters = {
    ...filters,
  };

  return useQuery({
    queryKey: equipmentKeys.list(effectiveFilters),
    queryFn: async () => {
      const params = buildEquipmentFilterParams(effectiveFilters);
      const response = await api.get<EquipmentListResponse>(
        `/equipment/list?${params.toString()}`,
      );
      return response;
    },
  });
}

export function useMapEquipment(filters?: Partial<EquipmentFilters>) {
  const effectiveFilters: EquipmentFilters = {
    ...filters,
  };

  return useQuery({
    queryKey: equipmentKeys.map(effectiveFilters),
    queryFn: async () => {
      const params = buildEquipmentFilterParams(effectiveFilters);
      const response = await api.get<EquipmentListResponse>(
        `/equipment/map?${params.toString()}`,
      );
      return response;
    },
    enabled: !!filters?.levelId,
  });
}

export function useEquipmentDetails(id: string | null) {
  return useEntityDetails<Equipment>(equipmentKeys.details(), "/equipment", id);
}

export function useEquipmentTypeDetails(id: string) {
  return useEntityDetails<EquipmentType>(
    equipmentKeys.type(),
    "/equipment/types",
    id,
  );
}

export function useEquipmentByType(typeId: string, page = 0, pageSize = 25) {
  return useQuery({
    queryKey: equipmentKeys.byType(typeId, page, pageSize),
    queryFn: () =>
      api.get<{ data: Equipment[]; meta: { totalCount: number } }>(
        `/equipment/types/${typeId}/equipment?limit=${pageSize}&offset=${page * pageSize}`,
      ),
    enabled: !!typeId,
  });
}

export function useManufacturerDetails(id: string) {
  return useEntityDetails<Manufacturer>(
    equipmentKeys.manufacturer(),
    "/equipment/manufacturers",
    id,
  );
}

export function useEquipmentByManufacturer(
  manufacturerId: string,
  page = 0,
  pageSize = 25,
) {
  return useQuery({
    queryKey: equipmentKeys.byManufacturer(manufacturerId, page, pageSize),
    queryFn: () =>
      api.get<{ data: Equipment[]; meta: { totalCount: number } }>(
        `/equipment/manufacturers/${manufacturerId}/equipment?limit=${pageSize}&offset=${page * pageSize}`,
      ),
    enabled: !!manufacturerId,
  });
}

export function useCreateEquipment() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { showAlert } = useAlert();

  return useMutation({
    mutationFn: async (data: CreateEquipmentRequest) => {
      const response = await api.post<{ data: Equipment }>("/equipment", data);
      return response.data;
    },
    onSuccess: (equipment) => {
      queryClient.invalidateQueries({ queryKey: equipmentKeys.all() });
      queryClient.invalidateQueries({ queryKey: equipmentKeys.lists() });
      showAlert("Equipment created successfully", "default");
      router.replace(`/equipment/${equipment.id}`);
    },
    onError: (error: Error) => {
      showAlert(error.message || "Failed to create equipment", "destructive");
    },
  });
}
