import type { ChannelResponse, StreamTokenResponse } from "@pin/contracts/chat";
import apiClient from "./api/client";

export const getStreamToken = async (): Promise<StreamTokenResponse> => {
  const response = await apiClient.get("/api/v1/chat/token");
  return response.data.data;
};

export const getOrCreateDirectChannel = async (
  otherUserId: string,
): Promise<ChannelResponse> => {
  const response = await apiClient.post("/api/v1/chat/channels/direct", {
    otherUserId,
  });
  return response.data.data;
};

export const getOrCreateGroupChannel = async (
  memberIds: string[],
  name?: string,
): Promise<ChannelResponse> => {
  const response = await apiClient.post("/api/v1/chat/channels/group", {
    memberIds,
    name,
  });
  return response.data.data;
};

export const addMembersToChannel = async (
  pinId: string,
  memberIds: string[],
): Promise<void> => {
  await apiClient.post(`/api/v1/chat/channels/pin/${pinId}/members`, {
    memberIds,
  });
};

export const removeMembersFromChannel = async (
  pinId: string,
  memberIds: string[],
): Promise<void> => {
  await apiClient.delete(`/api/v1/chat/channels/pin/${pinId}/members`, {
    data: { memberIds },
  });
};

export const editBroadcastMessage = async (
  messageId: string,
  text: string,
): Promise<void> => {
  await apiClient.put(`/api/v1/chat/messages/${messageId}`, { text });
};

export const deleteBroadcastMessage = async (
  messageId: string,
): Promise<void> => {
  await apiClient.delete(`/api/v1/chat/messages/${messageId}`);
};
