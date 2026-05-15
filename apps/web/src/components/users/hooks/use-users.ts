import { api } from "@/lib/api";
import { useEntityDetails } from "@/lib/hooks/use-entity-details";
import {
  useCreateMutation,
  useDeleteMutation,
  useUpdateMutation,
} from "@/lib/hooks/use-entity-mutation";
import { usePaginatedList } from "@/lib/hooks/use-paginated-list";
import type { RegisterUserRequest } from "@pin/contracts/auth";
import type { Pin, User } from "@pin/contracts/entities";
import type { UpdateUserRequest } from "@pin/contracts/users";
import { departmentKeys, userKeys } from "@pin/query-keys";
import { useQuery } from "@tanstack/react-query";

interface Media {
  id: string;
  url: string;
  fileName?: string | null;
  fileSize?: number | null;
  mimeType?: string | null;
  uploadedAt: string;
  uploadedBy?: {
    id: string;
    firstName: string;
    lastName: string;
    profilePicture?: string | null;
  };
  entityType:
    | "pin"
    | "equipment"
    | "location"
    | "inventory"
    | "note"
    | "completion"
    | null;
  entityId: string | null;
  entityName?: string | null;
}

const MUTATION_CONFIG = {
  invalidateKeys: [userKeys.all(), departmentKeys.all()],
  entityName: "User",
};

interface UserListParams {
  q?: string;
  limit?: number;
  offset?: number;
  departmentIds?: string[];
  roleId?: string;
}

interface UserListResponse {
  data: User[];
  meta?: { totalCount: number };
}

export function useUsers(params?: UserListParams) {
  const searchParams = new URLSearchParams();
  if (params?.q?.trim()) searchParams.set("q", params.q.trim());
  if (params?.limit !== undefined)
    searchParams.set("limit", String(params.limit));
  if (params?.offset !== undefined)
    searchParams.set("offset", String(params.offset));
  if (params?.departmentIds?.length)
    searchParams.set("departmentIds", params.departmentIds.join(","));
  if (params?.roleId) searchParams.set("roleId", params.roleId);

  const qs = searchParams.toString();

  const query = useQuery({
    queryKey: userKeys.list(params),
    queryFn: async () => {
      return api.get<UserListResponse>(qs ? `/users?${qs}` : "/users");
    },
  });

  return {
    ...query,
    data: query.data?.data ?? [],
    totalCount: query.data?.meta?.totalCount,
  };
}

export function useUserDetails(id: string) {
  return useEntityDetails<User>(userKeys.all(), "/users", id);
}

export function useCreateUser() {
  return useCreateMutation<RegisterUserRequest, User>(
    "/auth/register",
    MUTATION_CONFIG,
  );
}

export function useUpdateUser() {
  return useUpdateMutation<UpdateUserRequest, User>("/users", MUTATION_CONFIG);
}

export function useDeleteUser() {
  return useDeleteMutation("/users", MUTATION_CONFIG);
}

export function useUserCreatedPins(userId: string, page = 0, pageSize = 25) {
  return useQuery({
    queryKey: userKeys.pins(userId, "created", page, pageSize),
    queryFn: () =>
      api.get<{ data: Pin[]; meta: { totalCount: number } }>(
        `/users/${userId}/pins?type=created&limit=${pageSize}&offset=${page * pageSize}`,
      ),
    enabled: !!userId,
  });
}

export function useUserAssignedPins(userId: string, page = 0, pageSize = 25) {
  return useQuery({
    queryKey: userKeys.pins(userId, "assigned", page, pageSize),
    queryFn: () =>
      api.get<{ data: Pin[]; meta: { totalCount: number } }>(
        `/users/${userId}/pins?type=assigned&limit=${pageSize}&offset=${page * pageSize}`,
      ),
    enabled: !!userId,
  });
}

export function useUserMedia(userId: string) {
  return usePaginatedList<Media>(
    userKeys.media(userId),
    `/media/by-user/${userId}`,
    { enabled: !!userId },
  );
}
