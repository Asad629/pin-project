import type {
  ApiResponse,
  NotificationsResponse,
} from "@pin/contracts/entities";
import { AxiosResponse } from "axios";
import apiClient from "./api/client";

interface GetNotificationsParams {
  limit?: number;
  offset?: number;
  unreadOnly?: boolean;
  pinId?: string;
}

export const getNotifications = async (
  params: GetNotificationsParams = {},
): Promise<NotificationsResponse> => {
  const response: AxiosResponse<NotificationsResponse> = await apiClient.get(
    "/api/v1/notifications",
    { params },
  );
  return response.data;
};

export const markAsRead = async (notificationId: string): Promise<void> => {
  await apiClient.put(`/api/v1/notifications/${notificationId}/read`);
};

export const markAsUnread = async (notificationId: string): Promise<void> => {
  await apiClient.put(`/api/v1/notifications/${notificationId}/unread`);
};

export const markAllAsRead = async (): Promise<{ markedCount: number }> => {
  const response: AxiosResponse<ApiResponse<{ markedCount: number }>> =
    await apiClient.put("/api/v1/notifications/read-all");
  return response.data.data!;
};

export const deleteNotification = async (
  notificationId: string,
): Promise<void> => {
  await apiClient.delete(`/api/v1/notifications/${notificationId}`);
};

export const clearAllNotifications = async (): Promise<{
  deletedCount: number;
}> => {
  const response: AxiosResponse<ApiResponse<{ deletedCount: number }>> =
    await apiClient.delete("/api/v1/notifications/clear-all");
  return response.data.data!;
};

export const getUnreadCount = async (): Promise<{ unreadCount: number }> => {
  const response: AxiosResponse<ApiResponse<{ unreadCount: number }>> =
    await apiClient.get("/api/v1/notifications/unread-count");
  return response.data.data!;
};
