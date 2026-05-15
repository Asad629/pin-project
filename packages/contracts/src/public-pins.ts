import { z } from "zod";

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
        mimeType: z.string(),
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
