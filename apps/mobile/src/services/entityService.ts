import type { ApiResponse } from "@pin/contracts/entities";
import type { AxiosResponse } from "axios";
import apiClient from "./api/client";

export function createEntityService<TEntity>(endpoint: string) {
  return {
    getById: async (id: string): Promise<TEntity> => {
      const response: AxiosResponse<ApiResponse<TEntity>> = await apiClient.get(
        `${endpoint}/${id}`,
      );
      return response.data.data;
    },

    create: async <TCreate>(data: TCreate): Promise<ApiResponse<TEntity>> => {
      const response: AxiosResponse<ApiResponse<TEntity>> =
        await apiClient.post(endpoint, data);
      return response.data;
    },

    update: async <TUpdate>(
      id: string,
      data: TUpdate,
    ): Promise<ApiResponse<TEntity>> => {
      const response: AxiosResponse<ApiResponse<TEntity>> = await apiClient.put(
        `${endpoint}/${id}`,
        data,
      );
      return response.data;
    },

    patch: async <TUpdate>(
      id: string,
      data: TUpdate,
    ): Promise<ApiResponse<TEntity>> => {
      const response: AxiosResponse<ApiResponse<TEntity>> =
        await apiClient.patch(`${endpoint}/${id}`, data);
      return response.data;
    },

    remove: async (id: string): Promise<void> => {
      await apiClient.delete(`${endpoint}/${id}`);
    },

    updateMedia: async (
      id: string,
      operation: "add" | "remove",
      mediaIds: string[],
    ): Promise<void> => {
      await apiClient.post(`${endpoint}/${id}/media`, { operation, mediaIds });
    },
  };
}
