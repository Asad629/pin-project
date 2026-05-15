import { api } from "@/lib/api";
import type { Note } from "@pin/contracts/entities";
import { equipmentKeys, inventoryKeys, locationKeys } from "@pin/query-keys";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

type EntityType = "equipment" | "inventory" | "locations";

const API_PATH: Record<EntityType, string> = {
  equipment: "equipment",
  inventory: "inventory",
  locations: "locations",
};

function notesQueryKey(entityType: EntityType, entityId: string) {
  switch (entityType) {
    case "equipment":
      return equipmentKeys.notes(entityId);
    case "inventory":
      return inventoryKeys.notes(entityId);
    case "locations":
      return locationKeys.notes(entityId);
  }
}

export function useEntityNotes(entityType: EntityType, entityId: string) {
  const queryClient = useQueryClient();
  const path = API_PATH[entityType];
  const queryKey = notesQueryKey(entityType, entityId);

  const queryResult = useQuery<Note[]>({
    queryKey,
    queryFn: async () => {
      const response = await api.get<{ data: Note[] }>(
        `/${path}/${entityId}/notes`,
      );
      return response.data ?? [];
    },
    enabled: !!entityId,
    staleTime: 30 * 1000,
  });

  const createNoteMutation = useMutation({
    mutationFn: async (data: {
      userId: string;
      content: string;
      mediaIds?: string[];
      mentionedUserIds?: string[];
    }) => {
      const response = await api.post<Note>(`/${path}/${entityId}/notes`, data);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });

  const deleteNoteMutation = useMutation({
    mutationFn: async (noteId: string) => {
      await api.delete(`/${path}/${entityId}/notes/${noteId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });

  return {
    notes: queryResult.data ?? [],
    isLoading: queryResult.isLoading,
    createNote: createNoteMutation.mutateAsync,
    isCreatingNote: createNoteMutation.isPending,
    deleteNote: deleteNoteMutation.mutateAsync,
    isDeletingNote: deleteNoteMutation.isPending,
  };
}
