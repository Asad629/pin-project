import type { MediaOperation } from "@pin/contracts/common";
import type { Inventory } from "@pin/contracts/entities";
import type { UpdateInventoryRequest } from "@pin/contracts/inventory";
import { inventoryKeys } from "@pin/query-keys";
import { useMutation } from "@tanstack/react-query";
import {
  deleteInventory,
  getInventoryById,
  updateInventory,
  updateInventoryMedia,
} from "services/inventory";
import useEntityDetails from "../shared/useEntityDetails";
import { useInvalidation } from "../shared/useEntityMutation";

const useInventoryDetails = (inventoryId: string | undefined) => {
  const { invalidateAll, invalidateLists, removeDetail, queryClient } =
    useInvalidation({
      detailKey: inventoryKeys.mobile.detail(inventoryId),
      listKeys: [inventoryKeys.all(), inventoryKeys.mobile.search()],
    });

  const {
    data: inventory,
    isLoading,
    refetch,
    error,
  } = useEntityDetails<Inventory>({
    queryKey: inventoryKeys.mobile.details(),
    fetchFn: getInventoryById,
    id: inventoryId,
  });

  const updateInventoryMutation = useMutation({
    mutationFn: (data: UpdateInventoryRequest) =>
      updateInventory(inventoryId!, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: inventoryKeys.logs(inventoryId),
      });
      if (variables.notes && inventoryId) {
        queryClient.invalidateQueries({
          queryKey: inventoryKeys.notes(inventoryId),
          refetchType: "all",
        });
      }
      invalidateAll();
    },
  });

  const deleteInventoryMutation = useMutation({
    mutationFn: () => deleteInventory(inventoryId!),
    onSuccess: () => {
      removeDetail();
      invalidateLists();
    },
  });

  const updateMediaMutation = useMutation({
    mutationFn: ({ operation, mediaIds }: MediaOperation) =>
      updateInventoryMedia(inventoryId!, operation, mediaIds),
    onSuccess: invalidateAll,
  });

  return {
    inventory,
    isLoading,
    refetch,
    error,
    updateInventory: updateInventoryMutation.mutateAsync,
    deleteInventory: deleteInventoryMutation.mutateAsync,
    updateMedia: updateMediaMutation.mutateAsync,
    isUpdating: updateInventoryMutation.isPending,
    isDeleting: deleteInventoryMutation.isPending,
    isUpdatingMedia: updateMediaMutation.isPending,
  };
};

export default useInventoryDetails;
