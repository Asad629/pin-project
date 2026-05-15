import type { MediaOperation } from "@pin/contracts/common";
import type { Equipment } from "@pin/contracts/entities";
import type {
  EquipmentCondition,
  UpdateEquipmentRequest,
} from "@pin/contracts/equipment";
import { equipmentKeys } from "@pin/query-keys";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  deleteEquipment,
  getEquipmentById,
  updateEquipment,
  updateEquipmentCondition,
  updateEquipmentMedia,
} from "services/equipment";
import useEntityDetails from "../shared/useEntityDetails";
import { useInvalidation } from "../shared/useEntityMutation";

const useEquipmentDetails = (equipmentId: string | undefined) => {
  const queryClient = useQueryClient();
  const { invalidateAll, invalidateLists, removeDetail } = useInvalidation({
    detailKey: equipmentKeys.mobile.detail(equipmentId),
    listKeys: [
      equipmentKeys.all(),
      equipmentKeys.mobile.locations(),
      equipmentKeys.mobile.search(),
      equipmentKeys.mobile.nearby(),
      equipmentKeys.logs(equipmentId),
    ],
  });

  const {
    data: equipment,
    isLoading,
    refetch,
    error,
  } = useEntityDetails<Equipment>({
    queryKey: equipmentKeys.mobile.details(),
    fetchFn: getEquipmentById,
    id: equipmentId,
    gcTime: 2 * 60 * 1000,
  });

  const updateEquipmentMutation = useMutation({
    mutationFn: (data: UpdateEquipmentRequest) =>
      updateEquipment(equipmentId!, data),
    onSuccess: invalidateAll,
  });

  const deleteEquipmentMutation = useMutation({
    mutationFn: () => deleteEquipment(equipmentId!),
    onSuccess: () => {
      removeDetail();
      invalidateLists();
    },
  });

  const updateConditionMutation = useMutation({
    mutationFn: (data: { condition: EquipmentCondition; notes?: string }) =>
      updateEquipmentCondition(equipmentId!, data),
    onSuccess: (_, variables) => {
      invalidateAll();
      if (variables.notes && equipmentId) {
        queryClient.invalidateQueries({
          queryKey: equipmentKeys.notes(equipmentId),
          refetchType: "all",
        });
      }
    },
  });

  const updateMediaMutation = useMutation({
    mutationFn: ({ operation, mediaIds }: MediaOperation) =>
      updateEquipmentMedia(equipmentId!, operation, mediaIds),
    onSuccess: invalidateAll,
  });

  return {
    equipment,
    isLoading,
    refetch,
    error,
    updateEquipment: updateEquipmentMutation.mutateAsync,
    updateCondition: updateConditionMutation.mutateAsync,
    deleteEquipment: deleteEquipmentMutation.mutateAsync,
    updateMedia: updateMediaMutation.mutateAsync,
    isUpdatingEquipment: updateEquipmentMutation.isPending,
    isUpdatingCondition: updateConditionMutation.isPending,
    isDeletingEquipment: deleteEquipmentMutation.isPending,
  };
};

export default useEquipmentDetails;
