import type { ApiResponse, ChecklistItem } from "@pin/contracts/entities";
import type {
  BulkUpdateChecklistRequest,
  CreateChecklistItemRequest,
  UpdateChecklistItemRequest,
} from "@pin/contracts/pins";
import { AxiosResponse } from "axios";
import apiClient from "./api/client";

export const createChecklistItem = async (
  data: CreateChecklistItemRequest,
): Promise<ApiResponse<ChecklistItem>> => {
  const response: AxiosResponse<ApiResponse<ChecklistItem>> =
    await apiClient.post("/api/v1/checklist", data);
  return response.data;
};

export const updateChecklistItem = async (
  id: string,
  data: UpdateChecklistItemRequest,
): Promise<ApiResponse<ChecklistItem>> => {
  const response: AxiosResponse<ApiResponse<ChecklistItem>> =
    await apiClient.put(`/api/v1/checklist/${id}`, data);
  return response.data;
};

export const deleteChecklistItem = async (id: string): Promise<ApiResponse> => {
  const response: AxiosResponse<ApiResponse> = await apiClient.delete(
    `/api/v1/checklist/${id}`,
  );
  return response.data;
};

export const bulkUpdateChecklist = async (
  pinId: string,
  data: BulkUpdateChecklistRequest,
): Promise<ApiResponse<ChecklistItem[]>> => {
  const response: AxiosResponse<ApiResponse<ChecklistItem[]>> =
    await apiClient.put(`/api/v1/checklist/bulk/${pinId}`, data);
  return response.data;
};
