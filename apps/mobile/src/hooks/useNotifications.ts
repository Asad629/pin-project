import { notificationKeys } from "@pin/query-keys";
import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import * as Notifications from "expo-notifications";
import { useEffect, useMemo } from "react";
import {
  clearAllNotifications,
  deleteNotification,
  getNotifications,
  getUnreadCount,
  markAllAsRead,
  markAsRead,
  markAsUnread,
} from "services";

const NOTIFICATIONS_PER_PAGE = 20;

interface UseNotificationsParams {
  unreadOnly?: boolean;
}

const useNotifications = (params: UseNotificationsParams = {}) => {
  const queryClient = useQueryClient();
  const { unreadOnly = false } = params;

  const invalidateNotifications = () => {
    // Invalidate both badge and list queries
    queryClient.invalidateQueries({
      predicate: (query) => notificationKeys.matches(query.queryKey),
    });
  };

  const { data: badgeData } = useQuery({
    queryKey: notificationKeys.badge(),
    queryFn: getUnreadCount,
  });

  // Main notifications list query - with filters
  const {
    data,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
    isRefetching,
    isFetching,
  } = useInfiniteQuery({
    queryKey: notificationKeys.list({ unreadOnly }),
    queryFn: ({ pageParam = 0 }) =>
      getNotifications({
        limit: NOTIFICATIONS_PER_PAGE,
        offset: pageParam,
        unreadOnly,
      }),
    getNextPageParam: (lastPage, allPages) => {
      const loadedCount = allPages.reduce(
        (sum, page) => sum + page.data.length,
        0,
      );
      return loadedCount < lastPage.meta.totalCount ? loadedCount : undefined;
    },
    staleTime: 1000 * 30, // 30 seconds
    initialPageParam: 0,
    placeholderData: keepPreviousData,
  });

  // Flatten all pages of notifications into a single array
  const notifications = useMemo(
    () => data?.pages.flatMap((page) => page.data) || [],
    [data?.pages],
  );

  // Get counts from separate queries
  const unreadCount = badgeData?.unreadCount || 0;
  const totalCount = data?.pages[0]?.meta.totalCount || 0;

  // Sync badge count with system badge
  useEffect(() => {
    const setBadge = async () => {
      try {
        await Notifications.setBadgeCountAsync(unreadCount);
      } catch (error) {
        console.error("Error setting badge count:", error);
      }
    };
    setBadge();
  }, [unreadCount]);

  // Mutations
  const markAsReadMutation = useMutation({
    mutationFn: (notificationId: string) => markAsRead(notificationId),
    onSuccess: invalidateNotifications,
  });

  const markAsUnreadMutation = useMutation({
    mutationFn: (notificationId: string) => markAsUnread(notificationId),
    onSuccess: invalidateNotifications,
  });

  const markAllAsReadMutation = useMutation({
    mutationFn: () => markAllAsRead(),
    onSuccess: invalidateNotifications,
  });

  const deleteNotificationMutation = useMutation({
    mutationFn: (notificationId: string) => deleteNotification(notificationId),
    onSuccess: invalidateNotifications,
  });

  const clearAllMutation = useMutation({
    mutationFn: () => clearAllNotifications(),
    onSuccess: invalidateNotifications,
  });

  return {
    notifications,
    totalCount,
    unreadCount,
    isLoading,
    isRefetching,
    isFetching,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    // Mutations
    markAsRead: markAsReadMutation.mutateAsync,
    markAsUnread: markAsUnreadMutation.mutateAsync,
    markAllAsRead: markAllAsReadMutation.mutateAsync,
    deleteNotification: deleteNotificationMutation.mutateAsync,
    clearAll: clearAllMutation.mutateAsync,
    // Loading states
    isMarkingAsRead: markAsReadMutation.isPending,
    isMarkingAsUnread: markAsUnreadMutation.isPending,
    isMarkingAllAsRead: markAllAsReadMutation.isPending,
    isDeleting: deleteNotificationMutation.isPending,
    isClearingAll: clearAllMutation.isPending,
  };
};

export default useNotifications;
