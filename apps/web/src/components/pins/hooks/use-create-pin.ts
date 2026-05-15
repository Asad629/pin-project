import { useAlert } from "@/hooks/use-alert";
import { api } from "@/lib/api";
import type { Pin } from "@pin/contracts/entities";
import type { CreatePinRequest } from "@pin/contracts/pins";
import {
  equipmentKeys,
  pinKeys,
  projectKeys,
  seriesKeys,
} from "@pin/query-keys";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

interface RecurrenceCreatedResponse {
  type: "recurrence";
  recurrenceId: string;
  nextOccurrence: string;
  frequency: string;
  title: string;
}

type CreatePinResponse = Pin | RecurrenceCreatedResponse;

function isRecurrenceResponse(
  data: CreatePinResponse,
): data is RecurrenceCreatedResponse {
  return "type" in data && data.type === "recurrence";
}

export function useCreatePin() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { showAlert } = useAlert();

  return useMutation({
    mutationFn: async (data: CreatePinRequest) => {
      const response = await api.post<{ data: CreatePinResponse }>(
        "/pins",
        data,
      );
      return { result: response.data, projectId: data.projectId ?? null };
    },
    onSuccess: ({ result, projectId }) => {
      queryClient.invalidateQueries({ queryKey: pinKeys.maps() });
      queryClient.invalidateQueries({ queryKey: pinKeys.lists() });
      queryClient.invalidateQueries({ queryKey: pinKeys.groups() });
      queryClient.invalidateQueries({ queryKey: seriesKeys.lists() });

      if (projectId) {
        queryClient.invalidateQueries({
          queryKey: projectKeys.detail(projectId),
        });
        queryClient.invalidateQueries({
          queryKey: projectKeys.groupedPins(projectId),
        });
        queryClient.invalidateQueries({
          queryKey: projectKeys.searchPins(projectId),
        });
        queryClient.invalidateQueries({
          queryKey: projectKeys.availablePins(projectId),
        });
        queryClient.invalidateQueries({
          queryKey: projectKeys.logs(projectId),
        });
      }

      if (isRecurrenceResponse(result)) {
        showAlert("Recurring pin created successfully", "default");
        router.push(`/pins/series/${result.recurrenceId}`);
      } else {
        if (result.equipment) {
          queryClient.invalidateQueries({
            queryKey: equipmentKeys.detail(result.equipment.id),
          });
        }
        showAlert("Pin created successfully", "default");
        if (projectId) {
          router.push(`/projects/${projectId}`);
        } else {
          router.push(`/pins/${result.id}?from=create`);
        }
      }
    },
    onError: (error: Error) => {
      showAlert(error.message || "Failed to create pin", "destructive");
    },
  });
}
