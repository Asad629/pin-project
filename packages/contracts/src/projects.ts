import { z } from "zod";
import {
  followerIdsRequestSchema,
  paginationQuerySchema,
  uuidSchema,
} from "./common.js";
import {
  projectLogActionValues,
  projectStatusValues,
} from "./projects.values.js";

export {
  projectLogActionValues,
  projectStatusValues,
} from "./projects.values.js";

export const projectStatusSchema = z.enum(projectStatusValues);
export const projectLogActionSchema = z.enum(projectLogActionValues);

export const projectListQuerySchema = z.object({
  status: projectStatusSchema.optional(),
  ...paginationQuerySchema,
});

export const projectSearchQuerySchema = z.object({
  q: z.string().optional(),
  status: projectStatusSchema.optional(),
  ...paginationQuerySchema,
});

export const projectPinSearchQuerySchema = z.object({
  q: z.string().optional(),
  query: z.string().optional(),
  ...paginationQuerySchema,
});

export const projectPinCategoryInputSchema = z.object({
  name: z.string().min(1).trim(),
  color: z.string(),
});

export const createProjectRequestSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  targetDate: z.string().datetime().nullable().optional(),
  followerIds: z.array(uuidSchema).optional(),
  categories: z.array(projectPinCategoryInputSchema).optional(),
});

export const updateProjectRequestSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional(),
  targetDate: z.string().datetime().nullable().optional(),
  status: projectStatusSchema.optional(),
});

export const updateProjectFollowersRequestSchema = followerIdsRequestSchema;

export const addProjectPinsRequestSchema = z.object({
  pinIds: z
    .array(uuidSchema)
    .min(1, "Please select at least one pin")
    .max(50, "You can only add 50 pins at a time"),
});

export const removeProjectPinsRequestSchema = z.object({
  pinIds: z.array(uuidSchema).min(1, "Please select at least one pin"),
});

export const createProjectPinCategoryRequestSchema =
  projectPinCategoryInputSchema;

export const updateProjectPinCategoryRequestSchema =
  projectPinCategoryInputSchema.extend({
    pinIds: z.array(z.string()).optional(),
  });

export type ProjectStatus = z.infer<typeof projectStatusSchema>;
export type ProjectLogAction = z.infer<typeof projectLogActionSchema>;
export type ProjectListQuery = z.infer<typeof projectListQuerySchema>;
export type ProjectSearchQuery = z.infer<typeof projectSearchQuerySchema>;
export type ProjectPinSearchQuery = z.infer<typeof projectPinSearchQuerySchema>;
export type ProjectPinCategoryInput = z.infer<
  typeof projectPinCategoryInputSchema
>;
export type CreateProjectRequest = z.infer<typeof createProjectRequestSchema>;
export type UpdateProjectRequest = z.infer<typeof updateProjectRequestSchema>;
export type UpdateProjectFollowersRequest = z.infer<
  typeof updateProjectFollowersRequestSchema
>;
export type AddProjectPinsRequest = z.infer<typeof addProjectPinsRequestSchema>;
export type RemoveProjectPinsRequest = z.infer<
  typeof removeProjectPinsRequestSchema
>;
export type CreateProjectPinCategoryRequest = z.infer<
  typeof createProjectPinCategoryRequestSchema
>;
export type UpdateProjectPinCategoryRequest = z.infer<
  typeof updateProjectPinCategoryRequestSchema
>;
