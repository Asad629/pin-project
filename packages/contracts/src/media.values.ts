export const allowedMediaTypeValues = [
  "image/jpeg",
  "image/png",
  "image/heic",
  "image/heif",
  "image/webp",
  "image/gif",
  "video/mp4",
  "video/quicktime",
  "video/webm",
  "application/pdf",
] as const;

export type AllowedMediaType = (typeof allowedMediaTypeValues)[number];
