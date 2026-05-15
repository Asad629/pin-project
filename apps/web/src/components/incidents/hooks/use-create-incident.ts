import { useAlert } from "@/hooks/use-alert";
import { api } from "@/lib/api";
import type { Incident } from "@pin/contracts/entities";
import type { CreateIncidentRequest } from "@pin/contracts/incidents";
import { incidentKeys } from "@pin/query-keys";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

export function useCreateIncident() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { showAlert } = useAlert();

  return useMutation({
    mutationFn: async (data: CreateIncidentRequest) => {
      const response = await api.post<{ data: Incident }>("/incidents", {
        ...data,
        creationPlatform: "WEB",
      });
      return response.data;
    },
    onSuccess: (incident) => {
      queryClient.invalidateQueries({ queryKey: incidentKeys.lists() });
      queryClient.invalidateQueries({ queryKey: incidentKeys.maps() });

      showAlert("Incident created successfully", "default");

      router.push(`/incidents/${incident.id}`);
    },
    onError: (error: Error) => {
      showAlert(error.message || "Failed to create incident", "destructive");
    },
  });
}
