import { api } from "@/lib/api";
import type { MediaOperation } from "@pin/contracts/common";
import type { Equipment } from "@pin/contracts/entities";
import type {
  UpdateEquipmentConditionRequest,
  UpdateEquipmentRequest,
} from "@pin/contracts/equipment";
import { equipmentKeys } from "@pin/query-keys";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useEquipmentDetails(equipmentId: string) {
  const queryClient = useQueryClient();

  // Invalidation helpers
  const invalidateEquipment = () =>
    queryClient.invalidateQueries({
      queryKey: equipmentKeys.detail(equipmentId),
    });

  const invalidateEquipmentLists = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: equipmentKeys.all() }),
      queryClient.invalidateQueries({ queryKey: equipmentKeys.lists() }),
      queryClient.invalidateQueries({ queryKey: equipmentKeys.maps() }),
      queryClient.invalidateQueries({
        queryKey: equipmentKeys.logs(equipmentId),
      }),
    ]);

  const invalidateAll = () =>
    Promise.all([invalidateEquipment(), invalidateEquipmentLists()]);

  // Query for equipment details
  const queryResult = useQuery<Equipment | null>({
    queryKey: equipmentKeys.detail(equipmentId),
    queryFn: async () => {
      if (!equipmentId) return null;
      const response = await api.get<{ data: Equipment }>(
        `/equipment/${equipmentId}`,
      );
      return response.data;
    },
    enabled: !!equipmentId,
  });

  const { data: equipment, isLoading, isFetching, refetch } = queryResult;

  // Update equipment mutation
  const updateEquipmentMutation = useMutation({
    mutationFn: async (updateObject: UpdateEquipmentRequest) => {
      const response = await api.put<{ data: Equipment }>(
        `/equipment/${equipmentId}`,
        updateObject,
      );
      return response.data;
    },
    onSuccess: invalidateAll,
  });

  // Update condition mutation
  const updateConditionMutation = useMutation({
    mutationFn: async ({
      condition,
      notes,
    }: UpdateEquipmentConditionRequest) => {
      const response = await api.patch<{ data: Equipment }>(
        `/equipment/${equipmentId}/condition`,
        { condition, ...(notes ? { notes } : {}) },
      );
      return response.data;
    },
    onSuccess: () => {
      invalidateAll();
      queryClient.invalidateQueries({
        queryKey: equipmentKeys.notes(equipmentId),
        refetchType: "all",
      });
    },
  });

  // Media mutation
  const updateMediaMutation = useMutation({
    mutationFn: async ({ operation, mediaIds }: MediaOperation) => {
      const response = await api.post<{ data: Equipment }>(
        `/equipment/${equipmentId}/media`,
        { operation, mediaIds },
      );
      return response.data;
    },
    onSuccess: invalidateAll,
  });

  return {
    ...queryResult,
    equipment,
    isLoading,
    isFetching,
    refetch,
    // Update operations
    updateEquipment: updateEquipmentMutation.mutateAsync,
    isUpdatingEquipment: updateEquipmentMutation.isPending,
    // Condition operations
    updateCondition: updateConditionMutation.mutateAsync,
    isUpdatingCondition: updateConditionMutation.isPending,
    // Media operations
    updateMedia: updateMediaMutation.mutateAsync,
    isUpdatingMedia: updateMediaMutation.isPending,
  };
}
