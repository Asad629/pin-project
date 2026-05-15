import type {
  ApiResponse,
  User,
  UserAutoFollowLocation,
} from "@pin/contracts/entities";
import type {
  RegisterPushTokenRequest,
  UpdateUserRequest,
} from "@pin/contracts/users";
import { AxiosResponse } from "axios";
import { getFullName } from "../shared/utils/name";
import apiClient from "./api/client";

interface PushToken {
  id: string;
  userId: string;
  token: string;
  platform: string;
  osVersion?: string;
  appVersion?: string;
  deviceModel?: string;
  createdAt: string;
  updatedAt: string;
}

export const updateUser = async (
  id: string,
  data: UpdateUserRequest,
): Promise<ApiResponse<User>> => {
  const response: AxiosResponse<ApiResponse<User>> = await apiClient.put(
    `/api/v1/users/${id}`,
    data,
  );
  return response.data;
};

export const getUser = async (id: string): Promise<User | null> => {
  const response: AxiosResponse<ApiResponse<User>> = await apiClient.get(
    `/api/v1/users/${id}`,
  );
  return response.data?.data || null;
};

export const getUsers = async (): Promise<User[]> => {
  const response: AxiosResponse<ApiResponse<User[]>> =
    await apiClient.get("/api/v1/users");
  const result = response.data.data || [];
  return result.sort((a, b) => {
    const nameA = getFullName(a).toLowerCase();
    const nameB = getFullName(b).toLowerCase();
    if (nameA < nameB) {
      return -1;
    }
    if (nameA > nameB) {
      return 1;
    }
    return 0;
  });
};

export const searchUsers = async (
  query: string,
  limit = 4,
): Promise<User[]> => {
  const response: AxiosResponse<ApiResponse<User[]>> = await apiClient.get(
    "/api/v1/users/search",
    {
      params: { query, limit },
    },
  );
  return response.data.data || [];
};

export const registerPushToken = async (
  params: RegisterPushTokenRequest,
): Promise<PushToken> => {
  const response: AxiosResponse<ApiResponse<PushToken>> = await apiClient.post(
    "/api/v1/users/push-tokens/register",
    params,
  );
  return response.data.data!;
};

export const deletePushToken = async (token: string): Promise<void> => {
  await apiClient.delete(
    `/api/v1/users/push-tokens/${encodeURIComponent(token)}`,
  );
};

export const getUserAutoFollowLocations = async (
  userId: string,
): Promise<UserAutoFollowLocation[]> => {
  const response: AxiosResponse<ApiResponse<UserAutoFollowLocation[]>> =
    await apiClient.get(`/api/v1/users/${userId}/auto-follow-locations`);
  return response.data?.data || [];
};
