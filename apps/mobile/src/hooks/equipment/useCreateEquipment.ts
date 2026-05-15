import type { CreateEquipmentRequest } from "@pin/contracts/equipment";
import { equipmentKeys, locationKeys } from "@pin/query-keys";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createEquipment } from "../../services/equipment";

const useCreateEquipment = () => {
  const queryClient = useQueryClient();

  const createEquipmentMutation = useMutation({
    mutationFn: (data: CreateEquipmentRequest) => createEquipment(data),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: equipmentKeys.all() });
      queryClient.invalidateQueries({
        queryKey: equipmentKeys.mobile.locations(),
      });
      if (response.data?.locationId) {
        queryClient.invalidateQueries({
          queryKey: locationKeys.mobile.detail(response.data.locationId),
        });
      }
    },
  });

  return {
    createEquipment: createEquipmentMutation.mutateAsync,
    isCreatingEquipment: createEquipmentMutation.isPending,
  };
};

export default useCreateEquipment;
