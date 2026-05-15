import { useAlert } from "@/hooks/use-alert";
import { api } from "@/lib/api";
import { isApiError } from "@/lib/api/errors";
import { useMutation, useQueryClient } from "@tanstack/react-query";

function getErrorMessage(error: Error, fallback: string): string {
  if (isApiError(error)) {
    if (error.isForbidden) return "You don't have permission to do this";
    if (error.isNotFound) return "The requested resource was not found";
    if (error.isValidationError) return error.message;
    if (error.isServerError) return "Something went wrong. Please try again.";
  }
  return error.message || fallback;
}

interface MutationConfig {
  invalidateKeys: readonly (readonly unknown[])[];
  entityName: string;
}

export function useCreateMutation<TData, TResponse = TData>(
  endpoint: string,
  config: MutationConfig & {
    onSuccess?: (data: TResponse) => void;
  },
) {
  const queryClient = useQueryClient();
  const { showAlert } = useAlert();

  return useMutation({
    mutationFn: async (data: TData) => {
      const response = await api.post<{ data: TResponse }>(endpoint, data);
      return response.data;
    },
    onSuccess: (data) => {
      for (const key of config.invalidateKeys) {
        queryClient.invalidateQueries({ queryKey: key });
      }
      showAlert(`${config.entityName} created successfully`, "default");
      config.onSuccess?.(data);
    },
    onError: (error: Error) => {
      showAlert(
        getErrorMessage(
          error,
          `Failed to create ${config.entityName.toLowerCase()}`,
        ),
        "destructive",
      );
    },
  });
}

export function useUpdateMutation<TData, TResponse = TData>(
  endpoint: string,
  config: MutationConfig & {
    extraInvalidateKeys?: (variables: {
      id: string;
      data: TData;
    }) => readonly (readonly unknown[])[];
    onSuccess?: () => void;
  },
) {
  const queryClient = useQueryClient();
  const { showAlert } = useAlert();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: TData }) => {
      const response = await api.put<{ data: TResponse }>(
        `${endpoint}/${id}`,
        data,
      );
      return response.data;
    },
    onSuccess: (_, variables) => {
      for (const key of config.invalidateKeys) {
        queryClient.invalidateQueries({ queryKey: key });
      }
      if (config.extraInvalidateKeys) {
        for (const key of config.extraInvalidateKeys(variables)) {
          queryClient.invalidateQueries({ queryKey: key });
        }
      }
      showAlert(`${config.entityName} updated successfully`, "default");
      config.onSuccess?.();
    },
    onError: (error: Error) => {
      showAlert(
        getErrorMessage(
          error,
          `Failed to update ${config.entityName.toLowerCase()}`,
        ),
        "destructive",
      );
    },
  });
}

export function useDeleteMutation(
  endpoint: string,
  config: MutationConfig & {
    onSuccess?: () => void;
  },
) {
  const queryClient = useQueryClient();
  const { showAlert } = useAlert();

  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`${endpoint}/${id}`);
      return id;
    },
    onSuccess: () => {
      for (const key of config.invalidateKeys) {
        queryClient.invalidateQueries({ queryKey: key });
      }
      showAlert(`${config.entityName} deleted successfully`, "default");
      config.onSuccess?.();
    },
    onError: (error: Error) => {
      showAlert(
        getErrorMessage(
          error,
          `Failed to delete ${config.entityName.toLowerCase()}`,
        ),
        "destructive",
      );
    },
  });
}
