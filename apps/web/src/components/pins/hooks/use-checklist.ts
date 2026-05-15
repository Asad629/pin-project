import { api } from "@/lib/api";
import type { ChecklistItem } from "@pin/contracts/entities";
import type {
  BulkUpdateChecklistRequest,
  CreateChecklistItemRequest,
  UpdateChecklistItemRequest,
} from "@pin/contracts/pins";
import { pinKeys } from "@pin/query-keys";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useChecklist(pinId: string) {
  const queryClient = useQueryClient();

  const invalidatePinDetails = () => {
    queryClient.invalidateQueries({ queryKey: pinKeys.detail(pinId) });
  };

  const createItemMutation = useMutation({
    mutationFn: async (data: CreateChecklistItemRequest) => {
      const response = await api.post<{ data: ChecklistItem }>(
        "/checklist",
        data,
      );
      return response.data;
    },
    onSuccess: invalidatePinDetails,
  });

  const updateItemMutation = useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: UpdateChecklistItemRequest;
    }) => {
      const response = await api.put<{ data: ChecklistItem }>(
        `/checklist/${id}`,
        data,
      );
      return response.data;
    },
    onMutate: async ({ id, data }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: pinKeys.detail(pinId) });

      // Snapshot previous value
      const previousPinDetails = queryClient.getQueryData(
        pinKeys.detail(pinId),
      );

      // Optimistically update
      queryClient.setQueryData(pinKeys.detail(pinId), (old: unknown) => {
        const oldData = old as
          | { pin?: { checklistItems?: ChecklistItem[] } }
          | undefined;
        if (!oldData?.pin?.checklistItems) return old;

        return {
          ...oldData,
          pin: {
            ...oldData.pin,
            checklistItems: oldData.pin.checklistItems.map(
              (item: ChecklistItem) =>
                item.id === id ? { ...item, ...data } : item,
            ),
          },
        };
      });

      return { previousPinDetails };
    },
    onError: (_err, _variables, context) => {
      // Revert on error
      if (context?.previousPinDetails) {
        queryClient.setQueryData(
          pinKeys.detail(pinId),
          context.previousPinDetails,
        );
      }
    },
    onSettled: () => {
      // Refetch to ensure sync
      queryClient.invalidateQueries({ queryKey: pinKeys.detail(pinId) });
    },
  });

  const deleteItemMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/checklist/${id}`);
    },
    onSuccess: invalidatePinDetails,
  });

  const bulkMutation = useMutation({
    mutationFn: async (data: Partial<BulkUpdateChecklistRequest>) => {
      const response = await api.put<{ data: ChecklistItem[] }>(
        `/checklist/bulk/${pinId}`,
        data,
      );
      return response.data;
    },
    onSuccess: invalidatePinDetails,
  });

  return {
    createChecklistItem: createItemMutation.mutateAsync,
    updateChecklistItem: updateItemMutation.mutateAsync,
    deleteChecklistItem: deleteItemMutation.mutateAsync,
    bulkUpdateChecklist: bulkMutation.mutateAsync,
    invalidatePinDetails,
    isCreating: createItemMutation.isPending,
    isUpdating: updateItemMutation.isPending,
    isDeleting: deleteItemMutation.isPending,
    isBulkUpdating: bulkMutation.isPending,
  };
}
