import type { Project } from "@pin/contracts/entities";
import type { UpdateProjectRequest } from "@pin/contracts/projects";
import { projectKeys } from "@pin/query-keys";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { deleteProject, getProjectById, updateProject } from "src/services";

const useProjectDetails = (projectId: string | undefined) => {
  const queryClient = useQueryClient();

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: projectKeys.all() });
    queryClient.invalidateQueries({
      queryKey: projectKeys.mobile.detail(projectId),
    });
    queryClient.invalidateQueries({
      queryKey: projectKeys.mobile.categories(),
    });
  };

  const {
    data: project,
    isLoading,
    isFetching,
    refetch,
    error,
  } = useQuery<Project>({
    queryKey: projectKeys.mobile.detail(projectId),
    queryFn: () => getProjectById(projectId!),
    enabled: !!projectId,
    staleTime: 2 * 60 * 1000,
  });

  const updateProjectMutation = useMutation({
    mutationFn: (data: UpdateProjectRequest) => updateProject(projectId!, data),
    onSuccess: () => invalidate(),
  });

  const deleteProjectMutation = useMutation({
    mutationFn: () => deleteProject(projectId!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: projectKeys.all() });
      queryClient.removeQueries({
        queryKey: projectKeys.mobile.detail(projectId),
      });
    },
  });

  return {
    project,
    isLoading: isLoading || isFetching,
    refetch,
    error,
    updateProject: updateProjectMutation.mutateAsync,
    isUpdatingProject: updateProjectMutation.isPending,
    deleteProject: deleteProjectMutation.mutateAsync,
  };
};

export default useProjectDetails;
