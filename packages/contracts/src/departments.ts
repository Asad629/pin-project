import { z } from "zod";
import { paginationQuerySchema, uploadedAssetFileSchema } from "./common.js";

export const departmentListQuerySchema = z.object({
  q: z.string().optional(),
  ...paginationQuerySchema,
});

export const createDepartmentRequestSchema = z.object({
  name: z.string(),
  description: z.string().optional(),
  image: z.string().optional(),
  color: z.string().optional(),
  icon: z.string().optional(),
  svgIcon: z.array(uploadedAssetFileSchema).optional(),
  managerId: z.string().optional(),
});

export const updateDepartmentRequestSchema = z
  .object({
    name: z.string(),
    description: z.string(),
    managerId: z.string(),
    image: z.string(),
    color: z.string(),
    icon: z.string(),
    svgIcon: z.array(uploadedAssetFileSchema),
  })
  .partial()
  .refine(
    (data) =>
      data.name ||
      data.description ||
      data.managerId ||
      data.color ||
      data.icon ||
      data.svgIcon,
    "at least one property should be filled in to update.",
  );

export type CreateDepartmentRequest = z.infer<
  typeof createDepartmentRequestSchema
>;
export type DepartmentListQuery = z.infer<typeof departmentListQuerySchema>;
export type UpdateDepartmentRequest = z.infer<
  typeof updateDepartmentRequestSchema
>;
