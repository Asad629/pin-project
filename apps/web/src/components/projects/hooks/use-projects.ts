"use client";

import { useAlert } from "@/hooks/use-alert";
import { api } from "@/lib/api";
import {
  useCreateMutation,
  useDeleteMutation,
  useEntityDetails,
  usePaginatedSearch,
  useUpdateMutation,
} from "@/lib/hooks";
import type { MediaOperation } from "@pin/contracts/common";
import type {
  Project,
  ProjectCategoriesResponse,
  ProjectCategory,
  ProjectFollowersResponse,
  ProjectGroupedPinsResponse,
  ProjectLogsResponse,
  ProjectMedia,
  ProjectMediaResponse,
  ProjectPinsSearchResponse,
  ProjectsListResponse,
  User,
} from "@pin/contracts/entities";
import type {
  AddProjectPinsRequest,
  CreateProjectPinCategoryRequest,
  CreateProjectRequest,
  ProjectStatus,
  RemoveProjectPinsRequest,
  UpdateProjectFollowersRequest,
  UpdateProjectPinCategoryRequest,
  UpdateProjectRequest,
} from "@pin/contracts/projects";
import { pinKeys, projectKeys } from "@pin/query-keys";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

const PROJECTS_KEY = projectKeys.all();

function invalidateProjectScope(
  queryClient: ReturnType<typeof useQueryClient>,
  projectId?: string,
) {
  queryClient.invalidateQueries({ queryKey: projectKeys.all() });
  queryClient.invalidateQueries({ queryKey: pinKeys.lists() });
  queryClient.invalidateQueries({ queryKey: pinKeys.maps() });
  if (!projectId) return;
  queryClient.invalidateQueries({ queryKey: projectKeys.detail(projectId) });
  queryClient.invalidateQueries({ queryKey: projectKeys.logs(projectId) });
  queryClient.invalidateQueries({
    queryKey: projectKeys.categories(projectId),
  });
  queryClient.invalidateQueries({
    queryKey: projectKeys.groupedPins(projectId),
  });
  queryClient.invalidateQueries({
    queryKey: projectKeys.searchPins(projectId),
  });
  queryClient.invalidateQueries({ queryKey: projectKeys.media(projectId) });
  queryClient.invalidateQueries({
    queryKey: projectKeys.followers(projectId),
  });
}

export function useProjectsList(
  status: ProjectStatus = "ACTIVE",
  page = 0,
  pageSize = 25,
) {
  return useQuery({
    queryKey: projectKeys.list("list", status, page, pageSize),
    queryFn: () =>
      api.get<ProjectsListResponse>(
        `/projects?status=${status}&limit=${pageSize}&offset=${page * pageSize}`,
      ),
  });
}

export function useAvailablePinsForProject(
  projectId: string,
  query: string = "",
  page: number = 0,
  pageSize: number = 20,
) {
  return useQuery({
    queryKey: projectKeys.availablePins(projectId, query, page, pageSize),
    queryFn: async () => {
      const params = new URLSearchParams({
        limit: String(pageSize),
        offset: String(page * pageSize),
      });
      if (query.trim()) params.set("q", query.trim());
      return api.get<{
        data: Array<{
          id: string;
          title: string;
          status: string;
          location: { name: string } | null;
        }>;
        meta: { totalCount: number };
      }>(
        `/projects/${projectId}/assignments/available-pins?${params.toString()}`,
      );
    },
    enabled: !!projectId,
  });
}

export function useSearchProjects(
  query: string,
  filters?: { status?: ProjectStatus },
  page: number = 0,
  pageSize: number = 20,
) {
  return usePaginatedSearch<Project>(
    projectKeys.all(),
    "/projects",
    query,
    page,
    pageSize,
    { extraParams: filters?.status ? { status: filters.status } : undefined },
  );
}

export function useProjectDetails(id?: string | null) {
  return useEntityDetails<Project>(PROJECTS_KEY, "/projects", id);
}

export function useCreateProject() {
  return useCreateMutation<CreateProjectRequest, Project>("/projects", {
    invalidateKeys: [PROJECTS_KEY],
    entityName: "Project",
  });
}

export function useUpdateProject() {
  return useUpdateMutation<UpdateProjectRequest, Project>("/projects", {
    invalidateKeys: [PROJECTS_KEY],
    entityName: "Project",
    extraInvalidateKeys: ({ id }) => [
      projectKeys.detail(id),
      projectKeys.logs(id),
      projectKeys.groupedPins(id),
      projectKeys.media(id),
    ],
  });
}

export function useDeleteProject() {
  return useDeleteMutation("/projects", {
    invalidateKeys: [PROJECTS_KEY],
    entityName: "Project",
  });
}

export function useProjectLogs(projectId: string, page = 0, pageSize = 50) {
  return useQuery({
    queryKey: projectKeys.logs(projectId, page, pageSize),
    queryFn: () =>
      api.get<ProjectLogsResponse>(
        `/projects/${projectId}/logs?limit=${pageSize}&offset=${page * pageSize}`,
      ),
    enabled: !!projectId,
    placeholderData: keepPreviousData,
  });
}

export function useProjectGroupedPins(projectId: string) {
  return useQuery({
    queryKey: projectKeys.groupedPins(projectId),
    queryFn: () =>
      api.get<ProjectGroupedPinsResponse>(
        `/projects/${projectId}/assignments/pins-grouped`,
      ),
    enabled: !!projectId,
  });
}

export function useProjectPinsSearch(
  projectId: string,
  query = "",
  page = 0,
  pageSize = 50,
) {
  return useQuery({
    queryKey: projectKeys.searchPins(projectId, query, page, pageSize),
    queryFn: () => {
      const params = new URLSearchParams({
        limit: String(pageSize),
        offset: String(page * pageSize),
      });
      if (query.trim()) params.set("query", query.trim());
      return api.get<ProjectPinsSearchResponse>(
        `/projects/${projectId}/assignments/search-pins?${params.toString()}`,
      );
    },
    enabled: !!projectId,
  });
}

export function useProjectCategories(projectId: string) {
  return useQuery({
    queryKey: projectKeys.categories(projectId),
    queryFn: () =>
      api.get<ProjectCategoriesResponse>(
        `/projects/${projectId}/pinCategories`,
      ),
    enabled: !!projectId,
  });
}

export function useCreateProjectCategory(projectId: string) {
  const queryClient = useQueryClient();
  const { showAlert } = useAlert();

  return useMutation({
    mutationFn: async (data: CreateProjectPinCategoryRequest) => {
      const response = await api.post<{ data: ProjectCategory }>(
        `/projects/${projectId}/pinCategories`,
        data,
      );
      return response.data;
    },
    onSuccess: () => {
      invalidateProjectScope(queryClient, projectId);
      showAlert("Category created successfully");
    },
    onError: (error: Error) => {
      showAlert(error.message || "Failed to create category", "destructive");
    },
  });
}

export function useUpdateProjectCategory(projectId: string) {
  const queryClient = useQueryClient();
  const { showAlert } = useAlert();

  return useMutation({
    mutationFn: async ({
      categoryId,
      data,
    }: {
      categoryId: string;
      data: UpdateProjectPinCategoryRequest;
    }) => {
      const response = await api.put<{ data: ProjectCategory }>(
        `/projects/${projectId}/pinCategories/${categoryId}`,
        data,
      );
      return response.data;
    },
    onSuccess: () => {
      invalidateProjectScope(queryClient, projectId);
      showAlert("Category updated successfully");
    },
    onError: (error: Error) => {
      showAlert(error.message || "Failed to update category", "destructive");
    },
  });
}

export function useDeleteProjectCategory(projectId: string) {
  const queryClient = useQueryClient();
  const { showAlert } = useAlert();

  return useMutation({
    mutationFn: async (categoryId: string) => {
      await api.delete(`/projects/${projectId}/pinCategories/${categoryId}`);
    },
    onSuccess: () => {
      invalidateProjectScope(queryClient, projectId);
      showAlert("Category deleted successfully");
    },
    onError: (error: Error) => {
      showAlert(error.message || "Failed to delete category", "destructive");
    },
  });
}

export function useAddPinsToProject(projectId: string) {
  const queryClient = useQueryClient();
  const { showAlert } = useAlert();

  return useMutation({
    mutationFn: async (pinIds: AddProjectPinsRequest["pinIds"]) => {
      return api.post<{ data: { addedCount: number } }>(
        `/projects/${projectId}/assignments/pins`,
        { pinIds },
      );
    },
    onSuccess: () => {
      invalidateProjectScope(queryClient, projectId);
      showAlert("Pins added to project");
    },
    onError: (error: Error) => {
      showAlert(error.message || "Failed to add pins", "destructive");
    },
  });
}

export function useRemovePinsFromProject(projectId: string) {
  const queryClient = useQueryClient();
  const { showAlert } = useAlert();

  return useMutation({
    mutationFn: async (pinIds: RemoveProjectPinsRequest["pinIds"]) => {
      await api.delete(`/projects/${projectId}/assignments/pins`, { pinIds });
    },
    onSuccess: () => {
      invalidateProjectScope(queryClient, projectId);
      showAlert("Pins removed from project");
    },
    onError: (error: Error) => {
      showAlert(error.message || "Failed to remove pins", "destructive");
    },
  });
}

export function useMovePinProject() {
  const queryClient = useQueryClient();
  const { showAlert } = useAlert();

  return useMutation({
    mutationFn: async ({
      pinId,
      currentProjectId,
      nextProjectId,
    }: {
      pinId: string;
      currentProjectId?: string | null;
      nextProjectId?: string | null;
    }) => {
      if (currentProjectId && currentProjectId !== nextProjectId) {
        await api.delete(`/projects/${currentProjectId}/assignments/pins`, {
          pinIds: [pinId],
        });
      }

      if (nextProjectId && currentProjectId !== nextProjectId) {
        await api.post(`/projects/${nextProjectId}/assignments/pins`, {
          pinIds: [pinId],
        });
      }
    },
    onSuccess: (_, variables) => {
      invalidateProjectScope(
        queryClient,
        variables.currentProjectId ?? undefined,
      );
      invalidateProjectScope(queryClient, variables.nextProjectId ?? undefined);
      queryClient.invalidateQueries({
        queryKey: pinKeys.detail(variables.pinId),
      });
      showAlert("Project assignment updated");
    },
    onError: (error: Error) => {
      showAlert(
        error.message || "Failed to update project assignment",
        "destructive",
      );
    },
  });
}

export function useProjectMedia(projectId: string) {
  return useQuery({
    queryKey: projectKeys.media(projectId),
    queryFn: async () => {
      const response = await api.get<ProjectMediaResponse>(
        `/projects/${projectId}/media`,
      );
      return response.data as ProjectMedia[];
    },
    enabled: !!projectId,
  });
}

export function useUpdateProjectMedia(projectId: string) {
  const queryClient = useQueryClient();
  const { showAlert } = useAlert();

  return useMutation({
    mutationFn: async ({ operation, mediaIds }: MediaOperation) => {
      await api.put(`/projects/${projectId}/media`, { operation, mediaIds });
    },
    onSuccess: () => {
      invalidateProjectScope(queryClient, projectId);
      showAlert("Project documents updated");
    },
    onError: (error: Error) => {
      showAlert(
        error.message || "Failed to update project documents",
        "destructive",
      );
    },
  });
}

export function useProjectFollowers(projectId: string) {
  return useQuery({
    queryKey: projectKeys.followers(projectId),
    queryFn: async () => {
      const response = await api.get<ProjectFollowersResponse>(
        `/projects/${projectId}/assignments/followers`,
      );
      return response.data as User[];
    },
    enabled: !!projectId,
  });
}

export function useUpdateProjectFollowers(projectId: string) {
  const queryClient = useQueryClient();
  const { showAlert } = useAlert();

  return useMutation({
    mutationFn: async (
      followerIds: UpdateProjectFollowersRequest["followerIds"],
    ) => {
      await api.put(`/projects/${projectId}/assignments/followers`, {
        followerIds,
      });
    },
    onSuccess: () => {
      invalidateProjectScope(queryClient, projectId);
      showAlert("Followers updated");
    },
    onError: (error: Error) => {
      showAlert(error.message || "Failed to update followers", "destructive");
    },
  });
}

export function useFollowedProjects(limit = 5) {
  return useQuery({
    queryKey: projectKeys.followed(limit),
    queryFn: () =>
      api.get<ProjectsListResponse>(
        `/projects?status=ACTIVE&limit=${limit}&offset=0`,
      ),
  });
}
