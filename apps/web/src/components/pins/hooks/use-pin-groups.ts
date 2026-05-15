import { api } from "@/lib/api";
import type {
  Pin,
  PinGroup,
  PinGroupListResponse,
} from "@pin/contracts/entities";
import type {
  CreatePinGroupRequest,
  UpdatePinGroupRequest,
} from "@pin/contracts/pins";
import { pinKeys } from "@pin/query-keys";
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

interface PinGroupWithPins extends PinGroup {
  pins: Pin[];
}

interface PinGroupResponse {
  data: PinGroupWithPins;
}

const PINS_PAGE_SIZE = 25;

export function usePinGroups() {
  return useQuery({
    queryKey: pinKeys.groupList(),
    queryFn: async () => {
      const response = await api.get<PinGroupListResponse>("/pins/groups");
      return response.data || [];
    },
  });
}

export function usePinGroupsPaginated(options?: {
  search?: string;
  limit?: number;
  offset?: number;
}) {
  return useQuery({
    queryKey: pinKeys.groupPaginated(options),
    queryFn: async () => {
      const params = new URLSearchParams();
      if (options?.limit !== undefined)
        params.set("limit", String(options.limit));
      if (options?.offset !== undefined)
        params.set("offset", String(options.offset));
      if (options?.search) params.set("search", options.search);
      const response = await api.get<PinGroupListResponse>(
        `/pins/groups?${params.toString()}`,
      );
      return response;
    },
  });
}

export function usePinGroup(id: string | null) {
  return useQuery({
    queryKey: pinKeys.group(id),
    queryFn: async () => {
      if (!id) return null;
      const response = await api.get<PinGroupResponse>(`/pins/groups/${id}`);
      return response.data;
    },
    enabled: !!id,
  });
}

export function usePinGroupPinsInfinite(id: string | null) {
  return useInfiniteQuery({
    queryKey: pinKeys.groupPinsInfinite(id),
    queryFn: async ({ pageParam = 0 }) => {
      if (!id) return { data: [] as Pin[], meta: { totalCount: 0 } };
      const response = await api.get<PinGroupResponse>(
        `/pins/groups/${id}?limit=${PINS_PAGE_SIZE}&offset=${pageParam}`,
      );
      return {
        data: response.data.pins ?? [],
        meta: { totalCount: response.data.totalPinCount ?? 0 },
      };
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      if (lastPage.data.length < PINS_PAGE_SIZE) return undefined;
      const loadedCount = allPages.reduce(
        (sum, page) => sum + page.data.length,
        0,
      );
      return loadedCount;
    },
    enabled: !!id,
  });
}

export function usePinGroupPins(id: string | null, page = 0, pageSize = 25) {
  return useQuery({
    queryKey: pinKeys.groupPins(id, page, pageSize),
    queryFn: async () => {
      if (!id) return { data: [] as Pin[], meta: { totalCount: 0 } };
      const response = await api.get<PinGroupResponse>(
        `/pins/groups/${id}?limit=${pageSize}&offset=${page * pageSize}`,
      );
      return {
        data: response.data.pins ?? [],
        meta: { totalCount: response.data.totalPinCount ?? 0 },
      };
    },
    enabled: !!id,
  });
}

export function useCreatePinGroup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreatePinGroupRequest) => {
      const response = await api.post<{ data: PinGroup }>("/pins/groups", data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: pinKeys.groups() });
    },
  });
}

export function useDeletePinGroup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/pins/groups/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: pinKeys.lists() });
      queryClient.invalidateQueries({ queryKey: pinKeys.maps() });
      queryClient.invalidateQueries({ queryKey: pinKeys.groups() });
    },
  });
}

export function useUpdatePinGroup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: UpdatePinGroupRequest;
    }) => {
      const response = await api.put<{ data: PinGroup }>(
        `/pins/groups/${id}`,
        data,
      );
      return response.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: pinKeys.lists() });
      queryClient.invalidateQueries({ queryKey: pinKeys.maps() });
      queryClient.invalidateQueries({ queryKey: pinKeys.groups() });

      // Invalidate the specific group that was updated
      queryClient.invalidateQueries({ queryKey: pinKeys.group(variables.id) });

      // Invalidate pin details for affected pins
      const affectedPinIds = [
        ...(variables.data.addPinIds || []),
        ...(variables.data.removePinIds || []),
      ];
      affectedPinIds.forEach((pinId) => {
        queryClient.invalidateQueries({ queryKey: pinKeys.detail(pinId) });
      });
    },
  });
}
