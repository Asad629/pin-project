import type { CreateProjectRequest } from "@pin/contracts/projects";
import { projectKeys } from "@pin/query-keys";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createProject } from "src/services";

const useCreateProject = () => {
  const queryClient = useQueryClient();

  const createProjectMutation = useMutation({
    mutationFn: (data: CreateProjectRequest) => createProject(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: projectKeys.all() });
    },
  });

  return {
    createProject: createProjectMutation.mutateAsync,
    isCreatingProject: createProjectMutation.isPending,
  };
};

export default useCreateProject;
