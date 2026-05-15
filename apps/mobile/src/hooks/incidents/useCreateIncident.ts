import type { ApiResponse, Incident } from "@pin/contracts/entities";
import type { CreateIncidentRequest } from "@pin/contracts/incidents";
import { incidentKeys } from "@pin/query-keys";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createIncident } from "src/services/incidents";

const useCreateIncident = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation<
    ApiResponse<Incident>,
    Error,
    CreateIncidentRequest
  >({
    mutationFn: (data: CreateIncidentRequest) => createIncident(data),
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: incidentKeys.lists() });
      queryClient.invalidateQueries({ queryKey: incidentKeys.maps() });
    },
  });

  return {
    createIncident: mutation.mutateAsync,
    isLoading: mutation.isPending,
    error: mutation.error,
  };
};

export default useCreateIncident;
