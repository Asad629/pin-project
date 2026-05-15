import type { PaginatedResponse } from "@pin/contracts/common";
import type {
  ApiResponse,
  Inventory,
  InventoryCategory,
  InventoryFilters,
  InventoryListResponse,
  InventoryLogsResponse,
  InventoryPinsResponse,
  NearbyInventory,
  PaginatedSearchParams,
  Supplier,
} from "@pin/contracts/entities";
import type {
  CreateInventoryRequest,
  UpdateInventoryRequest,
} from "@pin/contracts/inventory";
import { AxiosResponse } from "axios";
import apiClient from "./api/client";
import { createEntityService } from "./entityService";

const inventoryService = createEntityService<Inventory>("/api/v1/inventory");

interface ReferenceListParams {
  q?: string;
  limit?: number;
  offset?: number;
}

const buildInventoryFilterParams = (
  filters: InventoryFilters,
): URLSearchParams => {
  const params = new URLSearchParams();
  if (filters.departmentIds?.length) {
    params.set("departmentIds", filters.departmentIds.join(","));
  }
  if (filters.categoriesIds?.length) {
    params.set("categoriesIds", filters.categoriesIds.join(","));
  }
  if (filters.status) {
    params.set(
      "status",
      Array.isArray(filters.status) ? filters.status.join(",") : filters.status,
    );
  }
  if (filters.levelId) params.set("levelId", filters.levelId);
  if (filters.limit !== undefined) params.set("limit", String(filters.limit));
  if (filters.offset !== undefined)
    params.set("offset", String(filters.offset));
  return params;
};

interface GetInventoryPinsParams {
  limit?: number;
  offset?: number;
}

interface GetInventoryLogsParams {
  limit?: number;
  offset?: number;
}

export const createInventory = async (
  data: CreateInventoryRequest,
): Promise<Inventory> => {
  const response: AxiosResponse<ApiResponse<Inventory>> = await apiClient.post(
    "/api/v1/inventory",
    data,
  );
  return response.data.data;
};

export const updateInventory = async (
  id: string,
  data: UpdateInventoryRequest,
): Promise<Inventory> => {
  const response: AxiosResponse<ApiResponse<Inventory>> = await apiClient.put(
    `/api/v1/inventory/${id}`,
    data,
  );
  return response.data.data;
};

export const deleteInventory = inventoryService.remove;

export const updateInventoryMedia = inventoryService.updateMedia;

export const getInventory = async (
  departmentIds?: string[],
): Promise<Inventory[]> => {
  const params: Record<string, string> = {};
  if (departmentIds && departmentIds.length > 0) {
    params.departmentIds = departmentIds.join(",");
  }
  const response: AxiosResponse<ApiResponse<Inventory[]>> = await apiClient.get(
    "/api/v1/inventory",
    { params },
  );
  return response.data.data || [];
};

export const getInventoryById = inventoryService.getById;

export const getInventoryList = async (
  filters: InventoryFilters,
): Promise<InventoryListResponse> => {
  const params = buildInventoryFilterParams(filters);
  const response: AxiosResponse<InventoryListResponse> = await apiClient.get(
    `/api/v1/inventory/list?${params.toString()}`,
  );
  return response.data;
};

export const getInventoryPins = async (
  inventoryId: string,
  params: GetInventoryPinsParams = {},
): Promise<InventoryPinsResponse> => {
  const response: AxiosResponse<InventoryPinsResponse> = await apiClient.get(
    `/api/v1/inventory/${inventoryId}/pins`,
    { params },
  );
  return response.data;
};

export const getInventoryMap = async (
  filters: InventoryFilters,
): Promise<InventoryListResponse> => {
  const params = buildInventoryFilterParams(filters);
  const response: AxiosResponse<InventoryListResponse> = await apiClient.get(
    `/api/v1/inventory/map?${params.toString()}`,
  );
  return response.data;
};

export const getInventoryLogs = async (
  inventoryId: string,
  params: GetInventoryLogsParams = {},
): Promise<InventoryLogsResponse> => {
  const response: AxiosResponse<InventoryLogsResponse> = await apiClient.get(
    `/api/v1/inventory/${inventoryId}/logs`,
    { params },
  );
  return response.data;
};

export const searchInventory = async (
  params: PaginatedSearchParams,
): Promise<PaginatedResponse<Inventory>> => {
  const response: AxiosResponse<PaginatedResponse<Inventory>> =
    await apiClient.get("/api/v1/inventory/search", {
      params: { q: params.query, limit: params.limit, offset: params.offset },
    });
  return { data: response.data.data || [], meta: response.data.meta };
};

export const getNearbyInventory = async (
  lat: number,
  lon: number,
  limit: number = 10,
): Promise<NearbyInventory[]> => {
  const response: AxiosResponse<ApiResponse<NearbyInventory[]>> =
    await apiClient.get("/api/v1/inventory/nearby", {
      params: { lat, lon, limit },
    });
  return response.data.data || [];
};

export const getSuppliersPage = async (
  params: ReferenceListParams = {},
): Promise<PaginatedResponse<Supplier>> => {
  const response: AxiosResponse<PaginatedResponse<Supplier>> =
    await apiClient.get("/api/v1/inventory/suppliers", {
      params: { q: params.q, limit: params.limit, offset: params.offset },
    });
  return { data: response.data.data || [], meta: response.data.meta };
};

export const getCategoriesPage = async (
  params: ReferenceListParams = {},
): Promise<PaginatedResponse<InventoryCategory>> => {
  const response: AxiosResponse<PaginatedResponse<InventoryCategory>> =
    await apiClient.get("/api/v1/inventory/categories", {
      params: { q: params.q, limit: params.limit, offset: params.offset },
    });
  return { data: response.data.data || [], meta: response.data.meta };
};
