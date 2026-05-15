import type { PaginatedResponse } from "@pin/contracts/common";
import type {
  ApiResponse,
  Equipment,
  EquipmentFilters,
  EquipmentListResponse,
  EquipmentLogsResponse,
  EquipmentPinsResponse,
  EquipmentType,
  InventoryListResponse,
  Manufacturer,
  NearbyEquipment,
  PaginatedSearchParams,
} from "@pin/contracts/entities";
import type {
  CreateEquipmentRequest,
  UpdateEquipmentConditionRequest,
  UpdateEquipmentRequest,
} from "@pin/contracts/equipment";
import { AxiosResponse } from "axios";
import apiClient from "./api/client";
import { createEntityService } from "./entityService";

interface ReferenceListParams {
  q?: string;
  limit?: number;
  offset?: number;
}

export const getEquipmentTypesPage = async (
  params: ReferenceListParams = {},
): Promise<PaginatedResponse<EquipmentType>> => {
  const response: AxiosResponse<PaginatedResponse<EquipmentType>> =
    await apiClient.get("/api/v1/equipment/types", {
      params: { q: params.q, limit: params.limit, offset: params.offset },
    });
  return { data: response.data.data || [], meta: response.data.meta };
};

export const createEquipmentType = async (data: {
  name: string;
  description?: string;
}): Promise<ApiResponse<EquipmentType>> => {
  const response: AxiosResponse<ApiResponse<EquipmentType>> =
    await apiClient.post("/api/v1/equipment/types", data);
  return response.data;
};

export const updateEquipmentType = async (
  id: string,
  data: { name?: string; description?: string },
): Promise<ApiResponse<EquipmentType>> => {
  const response: AxiosResponse<ApiResponse<EquipmentType>> =
    await apiClient.put(`/api/v1/equipment/types/${id}`, data);
  return response.data;
};

export const deleteEquipmentType = async (id: string): Promise<void> => {
  await apiClient.delete(`/api/v1/equipment/types/${id}`);
};

export const getManufacturersPage = async (
  params: ReferenceListParams = {},
): Promise<PaginatedResponse<Manufacturer>> => {
  const response: AxiosResponse<PaginatedResponse<Manufacturer>> =
    await apiClient.get("/api/v1/equipment/manufacturers", {
      params: { q: params.q, limit: params.limit, offset: params.offset },
    });
  return { data: response.data.data || [], meta: response.data.meta };
};

// Equipment
export const getEquipment = async (
  departmentIds?: string[],
): Promise<Equipment[]> => {
  const params: Record<string, string> = {};
  if (departmentIds && departmentIds.length > 0) {
    params.departmentIds = departmentIds.join(",");
  }
  const response: AxiosResponse<ApiResponse<Equipment[]>> = await apiClient.get(
    "/api/v1/equipment",
    { params },
  );
  return response.data.data || [];
};

export const searchEquipment = async (
  params: PaginatedSearchParams,
): Promise<PaginatedResponse<Equipment>> => {
  const response: AxiosResponse<PaginatedResponse<Equipment>> =
    await apiClient.get("/api/v1/equipment/search", {
      params: { q: params.query, limit: params.limit, offset: params.offset },
    });
  return { data: response.data.data || [], meta: response.data.meta };
};

export const getNearbyEquipment = async (
  lat: number,
  lon: number,
  limit: number = 10,
): Promise<NearbyEquipment[]> => {
  const response: AxiosResponse<ApiResponse<NearbyEquipment[]>> =
    await apiClient.get("/api/v1/equipment/nearby", {
      params: { lat, lon, limit },
    });
  return response.data.data || [];
};

const equipmentService = createEntityService<Equipment>("/api/v1/equipment");

export const getEquipmentById = equipmentService.getById;
export const createEquipment = (data: CreateEquipmentRequest) =>
  equipmentService.create(data);
export const updateEquipment = (id: string, data: UpdateEquipmentRequest) =>
  equipmentService.update(id, data);
export const updateEquipmentMedia = equipmentService.updateMedia;

export const updateEquipmentCondition = async (
  id: string,
  data: UpdateEquipmentConditionRequest,
): Promise<ApiResponse<Equipment>> => {
  const response: AxiosResponse<ApiResponse<Equipment>> = await apiClient.patch(
    `/api/v1/equipment/${id}/condition`,
    data,
  );
  return response.data;
};

export const deleteEquipment = equipmentService.remove;

interface GetEquipmentPinsParams {
  limit?: number;
  offset?: number;
  completed?: boolean;
}

interface GetEquipmentInventoryParams {
  limit?: number;
  offset?: number;
}

export const getEquipmentPins = async (
  equipmentId: string,
  params: GetEquipmentPinsParams = {},
): Promise<EquipmentPinsResponse> => {
  const response: AxiosResponse<EquipmentPinsResponse> = await apiClient.get(
    `/api/v1/equipment/${equipmentId}/pins`,
    { params },
  );
  return response.data;
};

export const getEquipmentInventory = async (
  equipmentId: string,
  params: GetEquipmentInventoryParams = {},
): Promise<InventoryListResponse> => {
  const response: AxiosResponse<InventoryListResponse> = await apiClient.get(
    `/api/v1/equipment/${equipmentId}/inventory`,
    { params },
  );
  return response.data;
};

interface GetEquipmentLogsParams {
  limit?: number;
  offset?: number;
}

export const getEquipmentLogs = async (
  equipmentId: string,
  params: GetEquipmentLogsParams = {},
): Promise<EquipmentLogsResponse> => {
  const response: AxiosResponse<EquipmentLogsResponse> = await apiClient.get(
    `/api/v1/equipment/${equipmentId}/logs`,
    { params },
  );
  return response.data;
};

const buildEquipmentFilterParams = (
  filters: EquipmentFilters,
): URLSearchParams => {
  const params = new URLSearchParams();

  if (filters.condition) params.set("condition", filters.condition);
  if (filters.equipmentTypeId)
    params.set("equipmentTypeId", filters.equipmentTypeId);
  if (filters.departmentIds?.length) {
    params.set("departmentIds", filters.departmentIds.join(","));
  }
  if (filters.building) params.set("building", filters.building);
  if (filters.levelId) params.set("levelId", filters.levelId);
  if (filters.endOfLifeYear)
    params.set("endOfLifeYear", String(filters.endOfLifeYear));
  if (filters.limit !== undefined) params.set("limit", String(filters.limit));
  if (filters.offset !== undefined)
    params.set("offset", String(filters.offset));

  return params;
};

export const getEquipmentMap = async (
  filters: EquipmentFilters,
): Promise<EquipmentListResponse> => {
  const params = buildEquipmentFilterParams(filters);
  const response: AxiosResponse<EquipmentListResponse> = await apiClient.get(
    `/api/v1/equipment/map?${params.toString()}`,
  );
  return response.data;
};

export const getEquipmentList = async (
  filters: EquipmentFilters,
): Promise<EquipmentListResponse> => {
  const params = buildEquipmentFilterParams(filters);
  const response: AxiosResponse<EquipmentListResponse> = await apiClient.get(
    `/api/v1/equipment/list?${params.toString()}`,
  );
  return response.data;
};
