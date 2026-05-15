import { z } from "zod";
import { uuidSchema } from "./common.js";

export const pinChannelParamsSchema = z.object({
  pinId: uuidSchema,
});

export const incidentChannelParamsSchema = z.object({
  incidentId: uuidSchema,
});

export const channelMembersRequestSchema = z.object({
  memberIds: z.array(uuidSchema).min(1).max(100),
});

export const directChannelRequestSchema = z.object({
  otherUserId: uuidSchema,
});

export const groupChannelRequestSchema = channelMembersRequestSchema.extend({
  name: z.string().max(100).optional(),
});

export const messageParamsSchema = z.object({
  messageId: z.string(),
});

export const updateMessageRequestSchema = z.object({
  text: z.string().min(1),
});

export type ChannelMembersRequest = z.infer<typeof channelMembersRequestSchema>;
export type DirectChannelRequest = z.infer<typeof directChannelRequestSchema>;
export type GroupChannelRequest = z.infer<typeof groupChannelRequestSchema>;
export type UpdateMessageRequest = z.infer<typeof updateMessageRequestSchema>;

export interface StreamTokenResponse {
  token: string;
}

export interface ChannelResponse {
  channelId: string;
  channelType: string;
}
