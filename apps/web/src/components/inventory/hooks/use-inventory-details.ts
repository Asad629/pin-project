import { api } from "@/lib/api";
import type { MediaOperation } from "@pin/contracts/common";
import type { Inventory } from "@pin/contracts/entities";
import type { UpdateInventoryRequest } from "@pin/contracts/inventory";
import { inventoryKeys } from "@pin/query-keys";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useInventoryDetails(inventoryId: string) {
  const queryClient = useQueryClient();

  const invalidateInventory = () =>
    queryClient.invalidateQueries({
      queryKey: inventoryKeys.detail(inventoryId),
    });

  const invalidateInventoryLists = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: inventoryKeys.all() }),
      queryClient.invalidateQueries({ queryKey: inventoryKeys.lists() }),
      queryClient.invalidateQueries({ queryKey: inventoryKeys.maps() }),
      queryClient.invalidateQueries({
        queryKey: inventoryKeys.logs(inventoryId),
      }),
    ]);

  const invalidateAll = () =>
    Promise.all([invalidateInventory(), invalidateInventoryLists()]);

  const queryResult = useQuery<Inventory | null>({
    queryKey: inventoryKeys.detail(inventoryId),
    queryFn: async () => {
      if (!inventoryId) return null;
      const response = await api.get<{ data: Inventory }>(
        `/inventory/${inventoryId}`,
      );
      return response.data;
    },
    enabled: !!inventoryId,
  });

  const { data: inventory, isLoading, isFetching, refetch } = queryResult;

  const updateInventoryMutation = useMutation({
    mutationFn: async (updateObject: UpdateInventoryRequest) => {
      const response = await api.put<{ data: Inventory }>(
        `/inventory/${inventoryId}`,
        updateObject,
      );
      return response.data;
    },
    onSuccess: (_, variables) => {
      invalidateAll();
      if (variables.notes) {
        queryClient.invalidateQueries({
          queryKey: inventoryKeys.notes(inventoryId),
          refetchType: "all",
        });
      }
    },
  });

  const updateMediaMutation = useMutation({
    mutationFn: async ({ operation, mediaIds }: MediaOperation) => {
      const response = await api.post<{ data: Inventory }>(
        `/inventory/${inventoryId}/media`,
        { operation, mediaIds },
      );
      return response.data;
    },
    onSuccess: invalidateAll,
  });

  return {
    ...queryResult,
    inventory,
    isLoading,
    isFetching,
    refetch,
    updateInventory: updateInventoryMutation.mutateAsync,
    isUpdatingInventory: updateInventoryMutation.isPending,
    updateMedia: updateMediaMutation.mutateAsync,
    isUpdatingMedia: updateMediaMutation.isPending,
  };
}
