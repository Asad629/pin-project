import type { ApiResponse, Note } from "@pin/contracts/entities";
import { equipmentKeys, inventoryKeys, locationKeys } from "@pin/query-keys";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { AxiosResponse } from "axios";
import apiClient from "services/api/client";

type EntityType = "inventory" | "equipment" | "location";

const API_PATH: Record<EntityType, string> = {
  inventory: "inventory",
  equipment: "equipment",
  location: "locations",
};

function notesQueryKey(entityType: EntityType, entityId: string) {
  switch (entityType) {
    case "equipment":
      return equipmentKeys.notes(entityId);
    case "inventory":
      return inventoryKeys.notes(entityId);
    case "location":
      return locationKeys.notes(entityId);
  }
}

const useEntityNotes = (entityType: EntityType, entityId: string) => {
  const queryClient = useQueryClient();
  const path = API_PATH[entityType];
  const queryKey = notesQueryKey(entityType, entityId);

  const {
    data: notes,
    isLoading,
    isFetching,
    refetch,
    error,
  } = useQuery<Note[]>({
    queryKey,
    queryFn: async () => {
      const response: AxiosResponse<ApiResponse<Note[]>> = await apiClient.get(
        `/api/v1/${path}/${entityId}/notes`,
      );
      return response.data.data || [];
    },
    enabled: !!entityId,
    staleTime: 30 * 1000,
    gcTime: 2 * 60 * 1000,
  });

  const createNoteMutation = useMutation({
    mutationFn: async (data: {
      userId: string;
      content: string;
      mediaIds?: string[];
      mentionedUserIds?: string[];
    }) => {
      const response: AxiosResponse<ApiResponse<Note>> = await apiClient.post(
        `/api/v1/${path}/${entityId}/notes`,
        data,
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });

  const deleteNoteMutation = useMutation({
    mutationFn: async (noteId: string) => {
      await apiClient.delete(`/api/v1/${path}/${entityId}/notes/${noteId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });

  return {
    notes: notes || [],
    isLoading,
    isFetching,
    refetch,
    error,
    createNote: createNoteMutation.mutateAsync,
    deleteNote: deleteNoteMutation.mutateAsync,
    isCreatingNote: createNoteMutation.isPending,
    isDeletingNote: deleteNoteMutation.isPending,
  };
};

export type { EntityType };
export default useEntityNotes;
