import type {
  ApiResponse,
  Pin,
  RecurringSeries,
  SeriesInstancesResponse,
  SeriesListResponse,
  TimelineResponse,
} from "@pin/contracts/entities";
import type {
  CloneSeriesRequest,
  SeriesEndType,
  SeriesInstanceFilter,
  UpdateSeriesScheduleRequest,
  UpdateSeriesTemplateRequest,
} from "@pin/contracts/series";
import type { AxiosResponse } from "axios";
import apiClient from "./api/client";

export const getRecurringSeries = async (
  active?: boolean,
  search?: string,
  limit?: number,
  offset?: number,
  status?: string[],
  frequency?: string[],
  departmentId?: string[],
): Promise<SeriesListResponse> => {
  const params: Record<string, string> = {};
  if (active !== undefined) params.active = String(active);
  if (status && status.length > 0) params.status = status.join(",");
  if (frequency && frequency.length > 0) params.frequency = frequency.join(",");
  if (departmentId && departmentId.length > 0)
    params.departmentId = departmentId.join(",");
  if (search) params.search = search;
  if (limit !== undefined) params.limit = String(limit);
  if (offset !== undefined) params.offset = String(offset);

  const response: AxiosResponse<SeriesListResponse> = await apiClient.get(
    "/api/v1/series",
    {
      params,
    },
  );
  return response.data;
};

export const getRecurringTimeline = async (
  frequency?: string[],
  departmentId?: string[],
): Promise<TimelineResponse> => {
  const params: Record<string, string> = {};
  if (frequency && frequency.length > 0) params.frequency = frequency.join(",");
  if (departmentId && departmentId.length > 0)
    params.departmentId = departmentId.join(",");

  const response: AxiosResponse<TimelineResponse> = await apiClient.get(
    "/api/v1/series/timeline",
    {
      params,
    },
  );
  return response.data;
};

export const getSeriesDetails = async (
  recurrenceId: string,
): Promise<RecurringSeries | null> => {
  const response: AxiosResponse<ApiResponse<RecurringSeries>> =
    await apiClient.get(`/api/v1/series/${recurrenceId}`);
  return response.data.data || null;
};

export const getSeriesInstances = async (
  recurrenceId: string,
  filter?: SeriesInstanceFilter,
  limit?: number,
  offset?: number,
): Promise<SeriesInstancesResponse> => {
  const params: Record<string, string> = {};
  if (filter) params.filter = filter;
  if (limit) params.limit = String(limit);
  if (offset) params.offset = String(offset);

  const response: AxiosResponse<ApiResponse<SeriesInstancesResponse>> =
    await apiClient.get(`/api/v1/series/${recurrenceId}/instances`, { params });
  return response.data.data!;
};

export const updateSeriesTemplate = async (
  recurrenceId: string,
  data: UpdateSeriesTemplateRequest,
): Promise<RecurringSeries> => {
  const response: AxiosResponse<ApiResponse<RecurringSeries>> =
    await apiClient.put(`/api/v1/series/${recurrenceId}`, data);
  return response.data.data!;
};

export const updateSeriesFollowers = async (
  recurrenceId: string,
  followerIds: string[],
): Promise<RecurringSeries> => {
  const response: AxiosResponse<ApiResponse<RecurringSeries>> =
    await apiClient.put(`/api/v1/series/${recurrenceId}/followers`, {
      followerIds,
    });
  return response.data.data!;
};

export const pauseSeriesById = async (
  recurrenceId: string,
): Promise<ApiResponse> => {
  const response: AxiosResponse<ApiResponse> = await apiClient.post(
    `/api/v1/series/${recurrenceId}/pause`,
  );
  return response.data;
};

export const resumeSeriesById = async (
  recurrenceId: string,
): Promise<ApiResponse> => {
  const response: AxiosResponse<ApiResponse> = await apiClient.post(
    `/api/v1/series/${recurrenceId}/resume`,
  );
  return response.data;
};

export const endSeriesById = async (
  recurrenceId: string,
  endType: SeriesEndType = "immediately",
  endDate?: string,
  occurrencesCount?: number,
): Promise<ApiResponse> => {
  const response: AxiosResponse<ApiResponse> = await apiClient.post(
    `/api/v1/series/${recurrenceId}/end`,
    { endType, endDate, occurrencesCount },
  );
  return response.data;
};

export const updateScheduleById = async (
  recurrenceId: string,
  timeOfDay: UpdateSeriesScheduleRequest["timeOfDay"],
  effectiveDate: UpdateSeriesScheduleRequest["effectiveDate"],
  newCreationDate?: UpdateSeriesScheduleRequest["newCreationDate"],
  newDaysToComplete?: UpdateSeriesScheduleRequest["newDaysToComplete"],
): Promise<ApiResponse> => {
  const response: AxiosResponse<ApiResponse> = await apiClient.post(
    `/api/v1/series/${recurrenceId}/update-schedule`,
    {
      timeOfDay,
      effectiveDate,
      ...(newCreationDate && { newCreationDate }),
      ...(newDaysToComplete !== undefined && { newDaysToComplete }),
    },
  );
  return response.data;
};

export const cloneSeriesById = async (
  recurrenceId: string,
  data: CloneSeriesRequest,
): Promise<ApiResponse<Pin>> => {
  const response: AxiosResponse<ApiResponse<Pin>> = await apiClient.post(
    `/api/v1/series/${recurrenceId}/clone`,
    data,
  );
  return response.data;
};
