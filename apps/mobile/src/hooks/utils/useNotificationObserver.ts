import { incidentKeys, notificationKeys, pinKeys } from "@pin/query-keys";
import { useQueryClient } from "@tanstack/react-query";
import * as Notifications from "expo-notifications";
import { router } from "expo-router";
import { useEffect, useRef } from "react";
import { InteractionManager } from "react-native";
import { useAuth } from "src/contexts/SessionContext";
import { markAsRead } from "src/services/notifications";

interface NotificationData {
  id?: string;
  url?: string;
  incidentId?: string;
  channelId?: string;
  notificationId?: string;
  grouped?: boolean;
  navigateTo?: string;
  chatMessageId?: string;
  [key: string]: unknown;
}

let pendingNotificationUrl: string | null = null;
let pendingNotificationId: string | null = null;

export function consumePendingNotification(): {
  url: string | null;
  notificationId: string | null;
} {
  const url = pendingNotificationUrl;
  const notificationId = pendingNotificationId;
  pendingNotificationUrl = null;
  pendingNotificationId = null;
  return { url, notificationId };
}

export function buildUrlFromData(data: NotificationData): string | null {
  if (typeof data.url === "string") return data.url;

  if (data.navigateTo === "due-soon-list") return "/(protected)/overdue-list";
  if (data.grouped || data.navigateTo === "notifications")
    return "/(protected)/notifications";

  if (
    data.channelId &&
    (data.navigateTo === "direct" ||
      data.navigateTo === "group" ||
      data.navigateTo === "department" ||
      data.navigateTo === "broadcast")
  ) {
    return `/(protected)/chat/${data.navigateTo}/${data.channelId}`;
  }

  if (data.incidentId) {
    const tab =
      data.navigateTo === "chat" || data.chatMessageId ? "chat" : "info";
    return `/(protected)/incidents/${data.incidentId}?tab=${tab}`;
  }

  if (data.id) {
    const tab =
      data.navigateTo === "chat" || data.chatMessageId ? "chat" : "info";
    return `/(protected)/pins/${data.id}?tab=${tab}`;
  }

  return null;
}

export default function useNotificationObserver() {
  const { isReady, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const hasHandledInitial = useRef(false);

  useEffect(() => {
    if (!isReady || !isAuthenticated) return;

    if (!hasHandledInitial.current) {
      hasHandledInitial.current = true;
      const response = Notifications.getLastNotificationResponse();
      if (response?.notification) {
        const data = response.notification.request.content.data as
          | NotificationData
          | undefined;
        if (data) {
          const url = buildUrlFromData(data);
          if (url) {
            pendingNotificationUrl = url;
            pendingNotificationId = data.notificationId ?? null;
          }
        }
      }
    }

    const foregroundSubscription =
      Notifications.addNotificationReceivedListener(() => {
        queryClient.invalidateQueries({ queryKey: notificationKeys.all });
        queryClient.invalidateQueries({ queryKey: pinKeys.lists() });
        queryClient.invalidateQueries({ queryKey: incidentKeys.lists() });
        queryClient.invalidateQueries({
          queryKey: incidentKeys.mobile.details(),
        });
        queryClient.invalidateQueries({ queryKey: incidentKeys.maps() });
        queryClient.invalidateQueries({ queryKey: pinKeys.mobile.details() });
      });

    const subscription = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        const data = response.notification.request.content.data as
          | NotificationData
          | undefined;
        if (!data) return;

        if (data.notificationId) {
          markAsRead(data.notificationId).catch((err) =>
            console.error("Failed to mark notification as read:", err),
          );
        }

        const url = buildUrlFromData(data);
        if (url) {
          queryClient.invalidateQueries({ queryKey: notificationKeys.all });
          router.push(url as any);
        }
      },
    );

    return () => {
      foregroundSubscription.remove();
      subscription.remove();
    };
  }, [isReady, isAuthenticated, queryClient]);
}

export function usePendingNotificationNavigation() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const { url, notificationId } = consumePendingNotification();
    if (!url) return;

    if (notificationId) {
      markAsRead(notificationId).catch((err) =>
        console.error("Failed to mark notification as read:", err),
      );
    }

    queryClient.invalidateQueries({ queryKey: notificationKeys.all });

    InteractionManager.runAfterInteractions(() => {
      router.push(url as any);
    });
  }, [queryClient]);
}
