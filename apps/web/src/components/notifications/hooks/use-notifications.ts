import { api } from "@/lib/api";
import { useAuthStore } from "@/lib/stores";
import type {
  ClearAllResponse,
  MarkAllReadResponse,
  NotificationsResponse,
  UnreadCountResponse,
} from "@pin/contracts/entities";
import { notificationKeys } from "@pin/query-keys";
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

const PAGE_SIZE = 50;

export function useNotificationsInfinite(unreadOnly: boolean) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return useInfiniteQuery({
    queryKey: notificationKeys.list({ unreadOnly }),
    queryFn: async ({ pageParam = 0 }) => {
      const params = new URLSearchParams({
        limit: String(PAGE_SIZE),
        offset: String(pageParam),
        unreadOnly: String(unreadOnly),
      });
      return api.get<NotificationsResponse>(
        `/notifications?${params.toString()}`,
      );
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      const lastPageData = lastPage?.data ?? [];
      const loadedCount = allPages.reduce(
        (sum, page) => sum + (page?.data?.length ?? 0),
        0,
      );
      if (lastPageData.length < PAGE_SIZE) return undefined;
      return loadedCount;
    },
    enabled: isAuthenticated,
  });
}

export function useNotificationUnreadCount() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return useQuery({
    queryKey: notificationKeys.badge(),
    queryFn: () => api.get<UnreadCountResponse>("/notifications/unread-count"),
    refetchInterval: isAuthenticated ? 30_000 : false,
    enabled: isAuthenticated,
  });
}

export function useNotificationMutations() {
  const queryClient = useQueryClient();

  const invalidateNotifications = () => {
    queryClient.invalidateQueries({
      predicate: (query) => notificationKeys.matches(query.queryKey),
      refetchType: "all",
    });
  };

  const markAsRead = useMutation({
    mutationFn: (notificationId: string) =>
      api.put(`/notifications/${notificationId}/read`, {}),
    onSuccess: invalidateNotifications,
  });

  const markAsUnread = useMutation({
    mutationFn: (notificationId: string) =>
      api.put(`/notifications/${notificationId}/unread`, {}),
    onSuccess: invalidateNotifications,
  });

  const markAllAsRead = useMutation({
    mutationFn: () =>
      api.put<MarkAllReadResponse>("/notifications/read-all", {}),
    onSuccess: invalidateNotifications,
  });

  const deleteNotification = useMutation({
    mutationFn: (notificationId: string) =>
      api.delete(`/notifications/${notificationId}`),
    onSuccess: invalidateNotifications,
  });

  const clearAll = useMutation({
    mutationFn: () => api.delete<ClearAllResponse>("/notifications/clear-all"),
    onSuccess: invalidateNotifications,
  });

  return {
    markAsRead,
    markAsUnread,
    markAllAsRead,
    deleteNotification,
    clearAll,
  };
}
