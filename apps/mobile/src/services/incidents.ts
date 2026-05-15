import type { PaginatedResponse } from "@pin/contracts/common";
import type {
  ApiResponse,
  Incident,
  IncidentFilters,
  IncidentListResponse,
  IncidentLog,
  IncidentReport,
  PaginatedSearchParams,
  User,
} from "@pin/contracts/entities";
import type {
  ChangeIncidentStatusRequest,
  CloseIncidentRequest,
  CreateIncidentReportRequest,
  CreateIncidentRequest,
  UpdateIncidentReportItemRequest,
  UpdateIncidentReportRequest,
  UpdateIncidentRequest,
} from "@pin/contracts/incidents";
import type { AxiosResponse } from "axios";
import apiClient from "./api/client";
import { createEntityService } from "./entityService";

const incidentService = createEntityService<Incident>("/api/v1/incidents");

export const createIncident = (data: CreateIncidentRequest) =>
  incidentService.create(data);

export const getIncidentDetails = async (
  incidentId: string,
): Promise<Incident | null> => {
  const response: AxiosResponse<ApiResponse<Incident>> = await apiClient.get(
    `/api/v1/incidents/${incidentId}`,
  );
  return response.data.data || null;
};

export const getIncidentLogs = async (
  incidentId: string,
): Promise<IncidentLog[]> => {
  const response: AxiosResponse<{ data: IncidentLog[] }> = await apiClient.get(
    `/api/v1/incidents/${incidentId}/logs`,
  );
  return response.data.data || [];
};

export const updateIncident = (
  incidentId: string,
  data: UpdateIncidentRequest,
) => incidentService.update(incidentId, data);

export const updateIncidentReport = async (
  incidentId: string,
  data: UpdateIncidentReportRequest,
): Promise<ApiResponse<Incident>> => {
  const response: AxiosResponse<ApiResponse<Incident>> = await apiClient.put(
    `/api/v1/incidents/${incidentId}/report`,
    data,
  );
  return response.data;
};

export const createIncidentReport = async (
  incidentId: string,
  data: CreateIncidentReportRequest,
): Promise<ApiResponse<IncidentReport>> => {
  const response: AxiosResponse<ApiResponse<IncidentReport>> =
    await apiClient.post(`/api/v1/incidents/${incidentId}/reports`, data);
  return response.data;
};

export const updateIncidentReportItem = async (
  incidentId: string,
  reportId: string,
  data: UpdateIncidentReportItemRequest,
): Promise<ApiResponse<IncidentReport>> => {
  const response: AxiosResponse<ApiResponse<IncidentReport>> =
    await apiClient.put(
      `/api/v1/incidents/${incidentId}/reports/${reportId}`,
      data,
    );
  return response.data;
};

export const deleteIncidentReport = async (
  incidentId: string,
  reportId: string,
): Promise<void> => {
  await apiClient.delete(`/api/v1/incidents/${incidentId}/reports/${reportId}`);
};

export const changeIncidentStatus = async (
  incidentId: string,
  data: ChangeIncidentStatusRequest,
): Promise<ApiResponse<Incident>> => {
  const response: AxiosResponse<ApiResponse<Incident>> = await apiClient.put(
    `/api/v1/incidents/${incidentId}/status`,
    data,
  );
  return response.data;
};

export const closeIncident = async (
  incidentId: string,
  data: CloseIncidentRequest,
): Promise<ApiResponse<Incident>> => {
  const response: AxiosResponse<ApiResponse<Incident>> = await apiClient.post(
    `/api/v1/incidents/${incidentId}/close`,
    data,
  );
  return response.data;
};

export const updateIncidentMedia = incidentService.updateMedia;

export const deleteIncident = incidentService.remove;

export const updateIncidentFollowers = async (
  incidentId: string,
  followerIds: string[],
): Promise<ApiResponse<{ updatedFollowers: User[] }>> => {
  const response: AxiosResponse<ApiResponse<{ updatedFollowers: User[] }>> =
    await apiClient.put(`/api/v1/incidents/${incidentId}/followers`, {
      followerIds,
    });
  return response.data;
};

const buildIncidentFilterParams = (
  filters: IncidentFilters,
): URLSearchParams => {
  const params = new URLSearchParams();

  if (filters.status) params.set("status", filters.status);
  if (filters.incidentType) params.set("incidentType", filters.incidentType);
  if (filters.incidentSubcategory)
    params.set("incidentSubcategory", filters.incidentSubcategory);
  if (filters.levelId) params.set("levelId", filters.levelId);
  if (filters.createdAfter) params.set("createdAfter", filters.createdAfter);
  if (filters.createdBefore) params.set("createdBefore", filters.createdBefore);
  if (filters.limit !== undefined) params.set("limit", String(filters.limit));
  if (filters.offset !== undefined)
    params.set("offset", String(filters.offset));

  return params;
};

export const getListIncidents = async (
  filters: IncidentFilters,
): Promise<IncidentListResponse> => {
  const params = buildIncidentFilterParams(filters);
  const response: AxiosResponse<IncidentListResponse> = await apiClient.get(
    `/api/v1/incidents/list?${params.toString()}`,
  );
  return response.data;
};

export const getMapIncidents = async (
  filters: IncidentFilters,
): Promise<IncidentListResponse> => {
  const params = buildIncidentFilterParams(filters);
  const response: AxiosResponse<IncidentListResponse> = await apiClient.get(
    `/api/v1/incidents/map?${params.toString()}`,
  );
  return response.data;
};

type SearchIncidentsParams = PaginatedSearchParams & {
  filters?: Partial<IncidentFilters>;
};

export const searchIncidents = async (
  params: SearchIncidentsParams,
): Promise<PaginatedResponse<Incident>> => {
  const queryParams: Record<string, string> = {};
  if (params.query) queryParams.q = params.query;
  if (params.limit !== undefined) queryParams.limit = String(params.limit);
  if (params.offset !== undefined) queryParams.offset = String(params.offset);

  const filters = params.filters;
  if (filters?.status) queryParams.status = filters.status;
  if (filters?.incidentType) queryParams.incidentType = filters.incidentType;
  if (filters?.levelId) queryParams.levelId = filters.levelId;
  if (filters?.createdAfter) queryParams.createdAfter = filters.createdAfter;
  if (filters?.createdBefore) queryParams.createdBefore = filters.createdBefore;

  const response: AxiosResponse<PaginatedResponse<Incident>> =
    await apiClient.get("/api/v1/incidents/search", { params: queryParams });
  return { data: response.data.data || [], meta: response.data.meta };
};
