import type { ProjectCategory } from "@pin/contracts/entities";
import { projectKeys } from "@pin/query-keys";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createProjectCategory,
  deleteProjectCategory,
  getProjectCategories,
  updateProjectCategory,
} from "src/services";

const useProjectCategories = (projectId: string) => {
  const queryClient = useQueryClient();

  const invalidateCategoriesList = () =>
    queryClient.invalidateQueries({
      queryKey: projectKeys.mobile.categories(),
    });

  const invalidatePinsList = () =>
    queryClient.invalidateQueries({ queryKey: projectKeys.mobile.pinsRoot() });

  const invalidateProjectDetails = () =>
    queryClient.invalidateQueries({ queryKey: projectKeys.mobile.details() });

  const invalidatePinsSearch = () => {
    queryClient.invalidateQueries({
      queryKey: projectKeys.mobile.pins(projectId),
    });
  };

  const invalidateAll = () => {
    (invalidateProjectDetails(),
      invalidateCategoriesList(),
      invalidatePinsList(),
      invalidatePinsSearch());
  };

  const {
    data: categories,
    isLoading,
    isFetching,
    refetch,
    ...queryResult
  } = useQuery<ProjectCategory[] | null>({
    queryKey: projectKeys.mobile.categories(projectId),
    queryFn: async () => await getProjectCategories(projectId),
    enabled: !!projectId,
  });

  const createCategory = useMutation({
    mutationFn: createProjectCategory,
    onSuccess: invalidateAll,
  });

  const updateCategory = useMutation({
    mutationFn: updateProjectCategory,
    onSuccess: invalidateAll,
  });

  const deleteCategory = useMutation({
    mutationFn: (categoryId: string) =>
      deleteProjectCategory(projectId, categoryId!),
    onSuccess: invalidateAll,
  });

  return {
    ...queryResult,
    categories,
    isLoading,
    isFetching,
    refetch,
    createProjectCategory: createCategory.mutateAsync,
    deleteProjectCategory: deleteCategory.mutateAsync,
    updateProjectCategory: updateCategory.mutateAsync,
  };
};

export default useProjectCategories;
