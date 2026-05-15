import type { CreateInventoryRequest } from "@pin/contracts/inventory";
import { inventoryKeys, locationKeys } from "@pin/query-keys";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createInventory } from "../../services/inventory";

const useCreateInventory = () => {
  const queryClient = useQueryClient();

  const createInventoryMutation = useMutation({
    mutationFn: (data: CreateInventoryRequest) => createInventory(data),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: inventoryKeys.all() });
      queryClient.invalidateQueries({
        queryKey: inventoryKeys.mobile.locations(),
      });
      if (response.locationId) {
        queryClient.invalidateQueries({
          queryKey: locationKeys.mobile.detail(response.locationId),
        });
      }
    },
  });

  return {
    createInventory: createInventoryMutation.mutateAsync,
    isCreatingInventory: createInventoryMutation.isPending,
  };
};

export default useCreateInventory;
