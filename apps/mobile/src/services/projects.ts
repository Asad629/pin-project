import type {
  ApiResponse,
  Media,
  Project,
  ProjectCategory,
  ProjectLogsResponse,
  ProjectPinsResponse,
  ProjectsListResponse,
  User,
} from "@pin/contracts/entities";
import type {
  CreateProjectRequest,
  ProjectListQuery,
  UpdateProjectPinCategoryRequest,
  UpdateProjectRequest,
} from "@pin/contracts/projects";
import { AxiosResponse } from "axios";
import apiClient from "./api/client";

interface LimitParams {
  limit?: number;
  offset?: number;
}

const buildProjectsFilter = (
  filters: Partial<ProjectListQuery>,
): URLSearchParams => {
  const params = new URLSearchParams();
  if (filters.status?.length) {
    params.set("status", filters.status);
  }
  if (filters.limit !== undefined) params.set("limit", String(filters.limit));
  if (filters.offset !== undefined)
    params.set("offset", String(filters.offset));
  return params;
};

export const createProject = async (
  data: CreateProjectRequest,
): Promise<Project> => {
  try {
    const response: AxiosResponse<ApiResponse<Project>> = await apiClient.post(
      "/api/v1/projects",
      data,
    );
    return response.data.data;
  } catch (error) {
    console.error("Error in createProject:", error);
    throw error;
  }
};

export const updateProject = async (
  id: string,
  data: UpdateProjectRequest,
): Promise<Project> => {
  try {
    const response: AxiosResponse<ApiResponse<Project>> = await apiClient.put(
      `/api/v1/projects/${id}`,
      data,
    );
    return response.data.data;
  } catch (error) {
    console.error("Error in updateProject:", error);
    throw error;
  }
};

export const getMyProjectsList = async (
  filters: Partial<ProjectListQuery>,
): Promise<ProjectsListResponse> => {
  const params = buildProjectsFilter(filters);
  const response: AxiosResponse<ProjectsListResponse> = await apiClient.get(
    `/api/v1/projects?${params.toString()}`,
  );
  return response.data;
};

export const getProjectById = async (id: string): Promise<Project> => {
  const response: AxiosResponse<ApiResponse<Project>> = await apiClient.get(
    `/api/v1/projects/${id}`,
  );
  return response.data.data;
};

export const getPinsByProjectId = async (
  id: string,
  params: LimitParams,
): Promise<ProjectPinsResponse> => {
  const response: AxiosResponse<ProjectPinsResponse> = await apiClient.get(
    `/api/v1/projects/${id}/assignments/pins`,
    { params },
  );
  return response.data;
};

export const getGroupedPinsByProject = async (
  id: string,
): Promise<ProjectCategory[]> => {
  const response: AxiosResponse<ApiResponse<ProjectCategory[]>> =
    await apiClient.get(`/api/v1/projects/${id}/assignments/pins-grouped`);
  return response.data.data;
};

export const searchPinsForProject = async (
  id: string,
  params: LimitParams & {
    query?: string;
    categoryId?: string;
  },
): Promise<ProjectPinsResponse> => {
  const response: AxiosResponse<ProjectPinsResponse> = await apiClient.get(
    `/api/v1/projects/${id}/assignments/search-pins`,
    {
      params,
    },
  );
  return response.data;
};

export const getAvailablePinsForProject = async (
  id: string,
  params: LimitParams & { query?: string },
): Promise<ProjectPinsResponse> => {
  const response: AxiosResponse<ProjectPinsResponse> = await apiClient.get(
    `/api/v1/projects/${id}/assignments/available-pins`,
    { params },
  );
  return response.data;
};

export const getProjectCategories = async (
  id: string,
): Promise<ProjectCategory[]> => {
  const response: AxiosResponse<ApiResponse<ProjectCategory[]>> =
    await apiClient.get(`/api/v1/projects/${id}/pinCategories`);
  return response.data.data;
};

export const createProjectCategory = async (data: {
  projectId: string;
  category: UpdateProjectPinCategoryRequest;
}): Promise<ProjectCategory> => {
  try {
    const response: AxiosResponse<ApiResponse<ProjectCategory>> =
      await apiClient.post(
        `/api/v1/projects/${data.projectId}/pinCategories`,

        data.category,
      );
    return response.data.data;
  } catch (error) {
    console.error("Error in createProjectCategory:", error);
    throw error;
  }
};

export const updateProjectCategory = async (data: {
  projectId: string;
  categoryId: string;
  category: UpdateProjectPinCategoryRequest;
}): Promise<ProjectCategory> => {
  try {
    const response: AxiosResponse<ApiResponse<ProjectCategory>> =
      await apiClient.put(
        `/api/v1/projects/${data.projectId}/pinCategories/${data.categoryId}`,

        data.category,
      );
    return response.data.data;
  } catch (error) {
    console.error("Error in updateProjectCategory:", error);
    throw error;
  }
};

export const deleteProjectCategory = async (
  projectId: string,
  categoryId: string,
): Promise<void> => {
  try {
    await apiClient.delete(
      `/api/v1/projects/${projectId}/pinCategories/${categoryId}`,
    );
  } catch (error) {
    console.error("Error in deleteProjectCategory:", error);
    throw error;
  }
};

export const getProjectLogs = async (
  id: string,
  params: LimitParams,
): Promise<ProjectLogsResponse> => {
  const response: AxiosResponse<ProjectLogsResponse> = await apiClient.get(
    `/api/v1/projects/${id}/logs`,
    { params },
  );
  return response.data;
};

export const deleteProject = async (id: string): Promise<void> => {
  await apiClient.delete(`/api/v1/projects/${id}`);
};

export const addPinsToProject = async (
  projectId: string,
  pinIds: string[],
): Promise<{ addedCount: number }> => {
  const response: AxiosResponse<ApiResponse<{ addedCount: number }>> =
    await apiClient.post(`/api/v1/projects/${projectId}/assignments/pins`, {
      pinIds,
    });
  return response.data.data;
};

export const removePinsFromProject = async (
  projectId: string,
  pinIds: string[],
): Promise<void> => {
  await apiClient.delete(`/api/v1/projects/${projectId}/assignments/pins`, {
    data: { pinIds },
  });
};

export const getProjectMedia = async (id: string): Promise<Media[]> => {
  const response: AxiosResponse<ApiResponse<Media[]>> = await apiClient.get(
    `/api/v1/projects/${id}/media`,
  );
  return response.data.data;
};

export const updateProjectMedia = async (
  id: string,
  operation: "add" | "remove",
  mediaIds: string[],
): Promise<void> => {
  await apiClient.put(`/api/v1/projects/${id}/media`, { operation, mediaIds });
};

export const getProjectFollowers = async (
  projectId: string,
): Promise<User[]> => {
  const response: AxiosResponse<ApiResponse<User[]>> = await apiClient.get(
    `/api/v1/projects/${projectId}/assignments/followers`,
  );
  return response.data.data;
};

export const updateProjectFollowers = async (
  projectId: string,
  followerIds: string[],
): Promise<void> => {
  await apiClient.put(`/api/v1/projects/${projectId}/assignments/followers`, {
    followerIds,
  });
};
