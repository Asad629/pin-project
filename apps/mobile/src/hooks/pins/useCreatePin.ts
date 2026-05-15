import type { ApiResponse, Pin } from "@pin/contracts/entities";
import type { CreatePinRequest } from "@pin/contracts/pins";
import { equipmentKeys, pinKeys, projectKeys } from "@pin/query-keys";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createPin } from "services";

const useCreatePin = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation<ApiResponse<Pin>, Error, CreatePinRequest>({
    mutationFn: (pinData: CreatePinRequest) => createPin(pinData),
    onSuccess: async (response) => {
      queryClient.invalidateQueries({ queryKey: pinKeys.maps() });
      queryClient.invalidateQueries({ queryKey: pinKeys.lists() });
      queryClient.invalidateQueries({ queryKey: projectKeys.mobile.details() });
      queryClient.invalidateQueries({
        queryKey: projectKeys.mobile.categories(),
      });
      queryClient.invalidateQueries({
        queryKey: projectKeys.mobile.pinsRoot(),
      });
      if (response.data?.equipment) {
        queryClient.invalidateQueries({
          queryKey: equipmentKeys.mobile.detail(response.data.equipment.id),
        });
      }
    },
    onError: (error) => {
      console.log(error, "error in createPin");
    },
  });

  return {
    createPin: mutation.mutateAsync,
    isLoading: mutation.isPending,
    error: mutation.error,
  };
};

export default useCreatePin;
