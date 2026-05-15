import type { ApiResponse, ChecklistItem } from "@pin/contracts/entities";
import type {
  BulkUpdateChecklistRequest,
  CreateChecklistItemRequest,
  UpdateChecklistItemRequest,
} from "@pin/contracts/pins";
import { pinKeys } from "@pin/query-keys";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  bulkUpdateChecklist,
  createChecklistItem,
  deleteChecklistItem,
  updateChecklistItem,
} from "services";

const useChecklist = (pinId: string) => {
  const queryClient = useQueryClient();

  const invalidatePinDetails = () => {
    queryClient.invalidateQueries({ queryKey: pinKeys.mobile.detail(pinId) });
  };

  const createItemMutation = useMutation<
    ApiResponse<ChecklistItem>,
    Error,
    CreateChecklistItemRequest
  >({
    mutationFn: (data: CreateChecklistItemRequest) => createChecklistItem(data),
    onSuccess: invalidatePinDetails,
  });

  const updateItemMutation = useMutation<
    ApiResponse<ChecklistItem>,
    Error,
    { id: string; data: UpdateChecklistItemRequest }
  >({
    mutationFn: ({ id, data }) => updateChecklistItem(id, data),
    onSuccess: invalidatePinDetails,
  });

  const deleteItemMutation = useMutation<ApiResponse, Error, string>({
    mutationFn: (id: string) => deleteChecklistItem(id),
    onSuccess: invalidatePinDetails,
  });

  const bulkMutation = useMutation<
    ApiResponse<ChecklistItem[]>,
    Error,
    BulkUpdateChecklistRequest
  >({
    mutationFn: (data: BulkUpdateChecklistRequest) =>
      bulkUpdateChecklist(pinId, data),
    onSuccess: invalidatePinDetails,
  });

  return {
    createChecklistItem: createItemMutation.mutateAsync,
    updateChecklistItem: updateItemMutation.mutateAsync,
    deleteChecklistItem: deleteItemMutation.mutateAsync,
    bulkUpdateChecklist: bulkMutation.mutateAsync,
    isCreating: createItemMutation.isPending,
    isUpdating: updateItemMutation.isPending,
    isDeleting: deleteItemMutation.isPending,
    isBulkUpdating: bulkMutation.isPending,
  };
};

export default useChecklist;
