import type {
  ApiResponse,
  PinGroup,
  PinGroupListResponse,
  UpdatePinGroupResponse,
} from "@pin/contracts/entities";
import type {
  CreatePinGroupRequest,
  UpdatePinGroupRequest,
} from "@pin/contracts/pins";
import { AxiosResponse } from "axios";
import apiClient from "./api/client";

export const listPinGroups = async (options?: {
  search?: string;
  limit?: number;
  offset?: number;
}): Promise<PinGroupListResponse> => {
  const params = new URLSearchParams();
  if (options?.search) params.set("search", options.search);
  if (options?.limit !== undefined) params.set("limit", String(options.limit));
  if (options?.offset !== undefined)
    params.set("offset", String(options.offset));

  const queryString = params.toString();
  const url = queryString
    ? `/api/v1/pins/groups?${queryString}`
    : "/api/v1/pins/groups";

  const response: AxiosResponse<PinGroupListResponse> =
    await apiClient.get(url);
  return response.data;
};

export const getPinGroup = async (
  groupId: string,
  options: { limit: number; offset: number },
): Promise<PinGroup | null> => {
  const params = new URLSearchParams();
  params.set("limit", String(options.limit));
  params.set("offset", String(options.offset));

  const response: AxiosResponse<ApiResponse<PinGroup>> = await apiClient.get(
    `/api/v1/pins/groups/${groupId}?${params.toString()}`,
  );
  return response.data.data || null;
};

export const createPinGroup = async (
  data: CreatePinGroupRequest,
): Promise<PinGroup> => {
  const response: AxiosResponse<ApiResponse<PinGroup>> = await apiClient.post(
    "/api/v1/pins/groups",
    data,
  );
  return response.data.data!;
};

export const updatePinGroup = async (
  groupId: string,
  data: UpdatePinGroupRequest,
): Promise<UpdatePinGroupResponse> => {
  const response: AxiosResponse<ApiResponse<UpdatePinGroupResponse>> =
    await apiClient.put(`/api/v1/pins/groups/${groupId}`, data);
  return response.data.data!;
};

export const deletePinGroup = async (groupId: string): Promise<void> => {
  await apiClient.delete(`/api/v1/pins/groups/${groupId}`);
};

export const addPinsToGroup = async (
  groupId: string,
  pinIds: string[],
  options?: { includeSeriesPins?: boolean },
): Promise<UpdatePinGroupResponse> => {
  return updatePinGroup(groupId, {
    addPinIds: pinIds,
    includeSeriesPins: options?.includeSeriesPins,
  });
};

export const removePinsFromGroup = async (
  groupId: string,
  options: { pinIds?: string[]; recurrenceIds?: string[] },
): Promise<UpdatePinGroupResponse> => {
  return updatePinGroup(groupId, {
    removePinIds: options.pinIds,
    removeRecurrenceIds: options.recurrenceIds,
  });
};

export const setRecurrenceGroup = async (
  recurrenceId: string,
  groupId: string | null,
): Promise<void> => {
  await apiClient.put(`/api/v1/series/${recurrenceId}/group`, { groupId });
};
