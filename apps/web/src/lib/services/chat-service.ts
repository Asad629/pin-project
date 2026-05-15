import { api } from "../api";

interface StreamTokenResponse {
  data: {
    token: string;
  };
}

interface DirectChannelResponse {
  data: {
    channelId: string;
    channelType: string;
  };
}

export const chatService = {
  async getStreamToken(): Promise<string> {
    const response = await api.get<StreamTokenResponse>("/chat/token");
    return response.data.token;
  },

  async getOrCreateDirectChannel(
    otherUserId: string,
  ): Promise<{ channelId: string; channelType: string }> {
    const response = await api.post<DirectChannelResponse>(
      "/chat/channels/direct",
      {
        otherUserId,
      },
    );
    return response.data;
  },

  async getOrCreateGroupChannel(
    memberIds: string[],
    name?: string,
  ): Promise<{ channelId: string; channelType: string }> {
    const response = await api.post<DirectChannelResponse>(
      "/chat/channels/group",
      {
        memberIds,
        name,
      },
    );
    return response.data;
  },
};
