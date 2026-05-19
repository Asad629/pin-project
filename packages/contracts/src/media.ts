import { z } from "zod";
import { allowedMediaTypeValues } from "./media.values.js";

export { allowedMediaTypeValues } from "./media.values.js";

export const allowedMediaTypeSchema = z.enum(allowedMediaTypeValues);

export const mediaPresignedFileSchema = z.object({
  filename: z.string().min(1),
  contentType: allowedMediaTypeSchema,
});

export const mediaPresignedUrlsRequestSchema = z.object({
  files: z.array(mediaPresignedFileSchema).min(1).max(20),
});

export const publicMediaPresignedUrlsRequestSchema = z.object({
  files: z.array(mediaPresignedFileSchema).min(1).max(5),
});

export const createMediaRecordSchema = z.object({
  key: z.string().min(1),
  fileName: z.string().min(1),
  fileSize: z.number().nonnegative(),
  mimeType: allowedMediaTypeSchema,
});

export const createMediaRecordsRequestSchema = z.object({
  media: z.array(createMediaRecordSchema),
});

export const deleteMediaRequestSchema = z.object({
  urls: z.array(z.string().url()),
});

export type AllowedMediaType = z.infer<typeof allowedMediaTypeSchema>;
export type MediaPresignedFile = z.infer<typeof mediaPresignedFileSchema>;
export type MediaPresignedUrlsRequest = z.infer<
  typeof mediaPresignedUrlsRequestSchema
>;
export type PublicMediaPresignedUrlsRequest = z.infer<
  typeof publicMediaPresignedUrlsRequestSchema
>;
export type MediaPresignedUrl = {
  uploadUrl: string;
  fileUrl: string;
  key: string;
  id: string;
  uploadHeaders: Record<string, string>;
};
export type CreateMediaRecord = z.infer<typeof createMediaRecordSchema>;
export type CreateMediaRecordsRequest = z.infer<
  typeof createMediaRecordsRequestSchema
>;
export type DeleteMediaRequest = z.infer<typeof deleteMediaRequestSchema>;
