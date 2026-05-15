import { publicMediaPresignedUrlsRequestSchema } from "@pin/contracts/media";
import { createPublicPinValidationSchema } from "@pin/contracts/public-pins";

export const createPublicPinSchema = createPublicPinValidationSchema;

export const publicPresignedUrlsSchema = {
  body: publicMediaPresignedUrlsRequestSchema,
};
