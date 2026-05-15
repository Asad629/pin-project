import { z } from "zod";
import { paginationQuerySchema, uuidSchema } from "./common.js";

export const auditLogQuerySchema = z.object({
  resource: z.string().optional(),
  actorId: uuidSchema.optional(),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
  ...paginationQuerySchema,
});

export type AuditLogQuery = z.infer<typeof auditLogQuerySchema>;
