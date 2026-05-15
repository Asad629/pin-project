import { z } from "zod";
import {
  creationPlatformValues,
  internalCreationPlatformValues,
  mediaOperationValues,
} from "./common.values.js";

export {
  creationPlatformValues,
  internalCreationPlatformValues,
  mediaOperationValues,
} from "./common.values.js";

export const uuidSchema = z.string().uuid();

export const idParamsSchema = z.object({
  id: uuidSchema,
});

export const stringIdParamsSchema = z.object({
  id: z.string().min(1),
});

export const uploadedAssetFileSchema = z.object({
  name: z.string(),
  type: z.string(),
  base64Data: z.string(),
  sizeBytes: z.number(),
});

export const paginationQuerySchema = {
  limit: z.coerce.number().min(0).default(20),
  offset: z.coerce.number().min(0).default(0),
};

export const paginationRequestSchema = z.object(paginationQuerySchema);

export const paginatedSearchQuerySchema = z.object({
  q: z.string().optional(),
  ...paginationQuerySchema,
});

export const relatedPinsQuerySchema = z.object({
  completed: z.enum(["true", "false"]).optional(),
  ...paginationQuerySchema,
});

export const nearbyQuerySchema = z.object({
  lat: z.coerce.number(),
  lon: z.coerce.number(),
  limit: z.coerce.number().int().min(1).default(10),
});

export const creationPlatformSchema = z.enum(creationPlatformValues);
export const internalCreationPlatformSchema = z.enum(
  internalCreationPlatformValues,
);

export const mediaOperationSchema = z.object({
  operation: z.enum(mediaOperationValues),
  mediaIds: z.array(z.string()).min(1),
});

export const followerIdsRequestSchema = z.object({
  followerIds: z.array(z.string()),
});

export const closeWithNoteRequestSchema = z.object({
  noteContent: z.string().optional().default(""),
  mediaIds: z.array(z.string()).optional().default([]),
  followerIds: z.array(z.string()).optional(),
});

export type PaginationQuery = {
  limit: number;
  offset: number;
};

export interface PaginatedResponse<TData, TMeta extends object = object> {
  data: TData[];
  meta: {
    totalCount: number;
  } & TMeta;
}

export type MediaOperation = z.infer<typeof mediaOperationSchema>;
export type UploadedAssetFile = z.infer<typeof uploadedAssetFileSchema>;
export type PaginationRequest = z.infer<typeof paginationRequestSchema>;
export type PaginatedSearchQuery = z.infer<typeof paginatedSearchQuerySchema>;
export type RelatedPinsQuery = z.infer<typeof relatedPinsQuerySchema>;
export type NearbyQuery = z.infer<typeof nearbyQuerySchema>;
export type CreationPlatform = z.infer<typeof creationPlatformSchema>;
export type InternalCreationPlatform = z.infer<
  typeof internalCreationPlatformSchema
>;
export type FollowerIdsRequest = z.infer<typeof followerIdsRequestSchema>;
export type CloseWithNoteRequest = z.input<typeof closeWithNoteRequestSchema>;
