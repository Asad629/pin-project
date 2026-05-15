import type { PaginatedResponse } from "@pin/contracts/common";
import type {
  ApiResponse,
  FeedItem,
  Incident,
  MapPinListResponse,
  PaginatedPinFilters,
  PaginatedSearchParams,
  Pin,
  PinFilters,
  PinListResponse,
  PinLog,
  User,
} from "@pin/contracts/entities";
import type {
  AnalyzePinImageRequest,
  CreatePinRequest,
  ImageAnalysisResult,
  UpdatePinRequest,
} from "@pin/contracts/pins";
import type { AxiosResponse } from "axios";
import apiClient from "./api/client";
import { createEntityService } from "./entityService";

const pinService = createEntityService<Pin>("/api/v1/pins");

export const createPin = (data: CreatePinRequest) => pinService.create(data);

export const getPinDetails = async (pinId: string): Promise<Pin | null> => {
  const response: AxiosResponse<ApiResponse<Pin>> = await apiClient.get(
    `/api/v1/pins/${pinId}`,
  );
  return response.data.data || null;
};

export const getPinLogs = async (pinId: string): Promise<PinLog[]> => {
  const response: AxiosResponse<{ data: PinLog[] }> = await apiClient.get(
    `/api/v1/pins/${pinId}/logs`,
  );
  return response.data.data || [];
};

export const updatePin = (pinId: string, updateObject: UpdatePinRequest) =>
  pinService.patch(pinId, updateObject);

export const changePinStatus = async (
  pinId: string,
  status: string,
  updateScope?: "this_instance" | "this_and_future",
): Promise<ApiResponse<Pin>> => {
  const response: AxiosResponse<ApiResponse<Pin>> = await apiClient.post(
    `/api/v1/pins/${pinId}/status`,
    { status, ...(updateScope && { updateScope }) },
  );
  return response.data;
};

export const reassignPin = async (
  pinId: string,
  assigneeId: string | null | undefined,
  departmentId: string,
  updateScope?: "this_instance" | "this_and_future",
): Promise<ApiResponse<Pin>> => {
  const response: AxiosResponse<ApiResponse<Pin>> = await apiClient.post(
    `/api/v1/pins/${pinId}/assign`,
    { assigneeId, departmentId, ...(updateScope && { updateScope }) },
  );
  return response.data;
};

export const deletePin = async (pinId: string): Promise<void> => {
  await apiClient.delete(`/api/v1/pins/${pinId}`);
};

export const resolvePin = async (
  pinId: string,
  noteContent: string,
  mediaIds: string[] = [],
  timeSpentMinutes?: number,
  followerIds?: string[],
): Promise<ApiResponse<Pin>> => {
  const response: AxiosResponse<ApiResponse<Pin>> = await apiClient.post(
    `/api/v1/pins/${pinId}/resolve`,
    {
      noteContent,
      mediaIds,
      timeSpentMinutes,
      followerIds,
    },
  );
  return response.data;
};

// TODO: remove after clients migrate to /resolve
export const markPinComplete = async (
  pinId: string,
  noteContent: string,
  mediaIds: string[] = [],
  timeSpentMinutes?: number,
  followerIds?: string[],
): Promise<ApiResponse<Pin>> => {
  const response: AxiosResponse<ApiResponse<Pin>> = await apiClient.post(
    `/api/v1/pins/${pinId}/mark-complete`,
    {
      noteContent,
      mediaIds,
      timeSpentMinutes,
      followerIds,
    },
  );
  return response.data;
};

export const cancelInstance = async (
  pinId: string,
  reason?: string,
): Promise<ApiResponse<Pin>> => {
  const response: AxiosResponse<ApiResponse<Pin>> = await apiClient.post(
    `/api/v1/pins/${pinId}/cancel-instance`,
    {
      reason,
    },
  );
  return response.data;
};

export const convertToIncident = async (
  pinId: string,
  incidentType: string,
  followerIds: string[],
  incidentSubcategory?: string,
): Promise<ApiResponse<Incident>> => {
  const response: AxiosResponse<ApiResponse<Incident>> = await apiClient.post(
    `/api/v1/pins/${pinId}/convert-to-incident`,
    {
      incidentType,
      followerIds,
      ...(incidentSubcategory && { incidentSubcategory }),
    },
  );
  return response.data;
};

export const updateFollowers = async (
  pinId: string,
  followerIds: string[],
  updateScope?: "this_instance" | "this_and_future",
): Promise<ApiResponse<{ updatedFollowers: User[] }>> => {
  const response: AxiosResponse<ApiResponse<{ updatedFollowers: User[] }>> =
    await apiClient.put(`/api/v1/pins/${pinId}/followers`, {
      followerIds,
      ...(updateScope && { updateScope }),
    });
  return response.data;
};

type SearchPinsParams = PaginatedSearchParams & {
  filters?: Partial<PinFilters>;
};

export const searchPins = async (
  params: SearchPinsParams,
): Promise<PaginatedResponse<FeedItem>> => {
  const queryParams: Record<string, string> = {};

  if (params.query) {
    queryParams.q = params.query;
  }

  if (params.limit !== undefined) queryParams.limit = String(params.limit);
  if (params.offset !== undefined) queryParams.offset = String(params.offset);

  const filters = params.filters;
  if (filters) {
    if (filters.ownership) queryParams.ownership = filters.ownership;
    if (filters.departmentIds?.length)
      queryParams.departmentIds = filters.departmentIds.join(",");
    if (filters.status) queryParams.status = filters.status;
    if (filters.priority) queryParams.priority = filters.priority;
    if (filters.isPrivate) queryParams.isPrivate = "true";
    if (filters.isRecurring) queryParams.isRecurring = "true";
    if (filters.isOneTime) queryParams.isOneTime = "true";
    if (filters.isCreated) queryParams.isCreated = "true";
    if (filters.isCompleted) queryParams.isCompleted = "true";
    if (filters.groupsOnly) queryParams.groupsOnly = "true";
    if (filters.createdAfter) queryParams.createdAfter = filters.createdAfter;
    if (filters.createdBefore)
      queryParams.createdBefore = filters.createdBefore;
  }

  const response: AxiosResponse<PaginatedResponse<FeedItem>> =
    await apiClient.get("/api/v1/pins/search", {
      params: queryParams,
    });
  return { data: response.data.data || [], meta: response.data.meta };
};

export const updatePinMedia = pinService.updateMedia;

const buildFilterParams = (
  filters: PinFilters | PaginatedPinFilters,
): URLSearchParams => {
  const params = new URLSearchParams();

  params.set("ownership", filters.ownership);

  if (filters.departmentIds?.length) {
    params.set("departmentIds", filters.departmentIds.join(","));
  }
  if (filters.status) params.set("status", filters.status);
  if (filters.priority) params.set("priority", filters.priority);
  if (filters.isPrivate) params.set("isPrivate", "true");
  if (filters.isRecurring) params.set("isRecurring", "true");
  if (filters.recurrenceFrequency)
    params.set("recurrenceFrequency", filters.recurrenceFrequency);
  if (filters.isPaused) params.set("isPaused", "true");
  if (filters.isOneTime) params.set("isOneTime", "true");
  if (filters.isCreated) params.set("isCreated", "true");
  if (filters.isCompleted) params.set("isCompleted", "true");
  if (filters.showGroups) params.set("showGroups", "true");
  if (filters.groupsOnly) params.set("groupsOnly", "true");
  if (filters.levelId) params.set("levelId", filters.levelId);
  if (filters.createdAfter) params.set("createdAfter", filters.createdAfter);
  if (filters.createdBefore) params.set("createdBefore", filters.createdBefore);

  if ("limit" in filters && filters.limit !== undefined) {
    params.set("limit", String(filters.limit));
  }
  if ("offset" in filters && filters.offset !== undefined) {
    params.set("offset", String(filters.offset));
  }

  return params;
};

export const getMapPins = async (
  filters: PinFilters,
): Promise<MapPinListResponse> => {
  const params = buildFilterParams(filters);
  const response: AxiosResponse<MapPinListResponse> = await apiClient.get(
    `/api/v1/pins/map?${params.toString()}`,
  );
  return response.data;
};

export const getListPins = async (
  filters: PaginatedPinFilters,
): Promise<PinListResponse> => {
  const params = buildFilterParams(filters);
  const response: AxiosResponse<PinListResponse> = await apiClient.get(
    `/api/v1/pins/list?${params.toString()}`,
  );
  return response.data;
};

export const analyzeImage = async (
  mediaId: string,
  analysisContext: AnalyzePinImageRequest["analysisContext"] = "pin",
): Promise<ImageAnalysisResult> => {
  const response = await apiClient.post("/api/v1/pins/analyze-image", {
    mediaId,
    analysisContext,
  });
  return response.data.data;
};

export const getSuggestedTags = async (
  title: string,
  description?: string,
): Promise<string[]> => {
  const response: AxiosResponse<ApiResponse<string[]>> = await apiClient.post(
    "/api/v1/pins/tags-suggestions",
    { title, description },
  );
  return response.data.data || [];
};
