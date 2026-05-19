import { z } from "zod";
import { allowedMediaTypeSchema } from "./media.js";

/** UUID v4 used in public /request and /api/v1/public/{id} paths. */
export const PUBLIC_SUBMISSION_ID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isPublicSubmissionId(value: string): boolean {
  return PUBLIC_SUBMISSION_ID_REGEX.test(value);
}

export const publicSubmissionIdSchema = z
  .string()
  .regex(PUBLIC_SUBMISSION_ID_REGEX, "Invalid public submission link");

export const createPublicPinRequestSchema = z.object({
  locationId: z.string().min(1),
  title: z.string().min(1).max(200),
  description: z.string().max(2000).optional(),
  reporterEmail: z.string().email(),
  reporterName: z.string().min(1).max(100),
  files: z
    .array(
      z.object({
        url: z.string().url(),
        fileName: z.string(),
        mimeType: allowedMediaTypeSchema,
      }),
    )
    .max(5)
    .optional(),
  turnstileToken: z.string().min(1),
});

export const createPublicPinValidationSchema = {
  body: createPublicPinRequestSchema,
};

export type CreatePublicPinRequest = z.infer<
  typeof createPublicPinRequestSchema
>;
