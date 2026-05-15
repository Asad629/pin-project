import { z } from "zod";
import {
  creationPlatformSchema,
  creationPlatformValues,
  internalCreationPlatformSchema,
  internalCreationPlatformValues,
  paginationQuerySchema,
  uuidSchema,
  type CreationPlatform,
  type InternalCreationPlatform,
} from "./common.js";
import { incidentTypeSchema } from "./incidents.js";
import {
  activePinStatusFilterValues,
  pinOwnershipFilterValues,
  pinPriorityFilterValues,
  pinStatusValues,
  recurrenceFrequencyValues,
  updateScopeValues,
} from "./pins.values.js";

export {
  activePinStatusFilterValues,
  pinOwnershipFilterValues,
  pinPriorityFilterValues,
  pinStatusValues,
  recurrenceFrequencyValues,
  updateScopeValues,
} from "./pins.values.js";
export {
  creationPlatformSchema,
  creationPlatformValues,
  internalCreationPlatformSchema,
  internalCreationPlatformValues,
};

export const pinStatusSchema = z.enum(pinStatusValues);
export const activePinStatusFilterSchema = z.enum(activePinStatusFilterValues);
export const pinOwnershipFilterSchema = z.enum(pinOwnershipFilterValues);
export const pinPriorityFilterSchema = z.enum(pinPriorityFilterValues);
export const recurrenceFrequencySchema = z.enum(recurrenceFrequencyValues);
export const updateScopeSchema = z.enum(updateScopeValues);
export const hourlyTimeSchema = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Time must be in HH:MM format");

const hourlyTimeRefinement = <
  T extends { hourlyStartTime?: string; hourlyEndTime?: string },
>(
  data: T,
) => {
  if (data.hourlyStartTime && data.hourlyEndTime) {
    return data.hourlyStartTime !== data.hourlyEndTime;
  }
  return true;
};

const hourlyRequiredRefinement = <
  T extends {
    frequency?: string;
    hourlyStartTime?: string;
    hourlyEndTime?: string;
  },
>(
  data: T,
) => {
  if (data.frequency === "HOURLY") {
    return !!data.hourlyStartTime && !!data.hourlyEndTime;
  }
  return true;
};

export const recurrenceConfigSchema = z
  .object({
    enabled: z.boolean(),
    frequency: recurrenceFrequencySchema.default("DAILY"),
    day: z.string().optional(),
    time: hourlyTimeSchema,
    firstOccurrenceDate: z.string().datetime().nullable().optional(),
    daysToComplete: z.number().int().min(0).max(365).optional(),
    hourlyStartTime: hourlyTimeSchema.optional(),
    hourlyEndTime: hourlyTimeSchema.optional(),
    endDateTime: z.string().datetime().nullable().optional(),
    timezone: z.string().optional(),
  })
  .refine(hourlyRequiredRefinement, {
    message: "Hourly recurrence requires both start time and end time",
  })
  .refine(hourlyTimeRefinement, {
    message: "Start time and end time cannot be the same",
  })
  .optional();

export const pinListQuerySchema = z.object({
  ownership: pinOwnershipFilterSchema.default("assigned"),
  departmentIds: z
    .string()
    .optional()
    .transform((val) => val?.split(",").filter(Boolean)),
  status: activePinStatusFilterSchema.optional(),
  priority: pinPriorityFilterSchema.optional(),
  isPrivate: z.coerce.boolean().optional(),
  isRecurring: z.coerce.boolean().optional(),
  recurrenceFrequency: recurrenceFrequencySchema.optional(),
  isPaused: z.coerce.boolean().optional(),
  isOneTime: z.coerce.boolean().optional(),
  isCreated: z.coerce.boolean().optional(),
  isCompleted: z.coerce.boolean().optional(),
  showGroups: z.coerce.boolean().optional(),
  groupsOnly: z.coerce.boolean().optional(),
  levelId: z.string().optional(),
  createdAfter: z.string().datetime().optional(),
  createdBefore: z.string().datetime().optional(),
  reportedById: z.string().optional(),
  assigneeId: z.string().optional(),
  ...paginationQuerySchema,
});

export const pinSearchQuerySchema = z.object({
  q: z.string().optional(),
  createdAfter: z.string().datetime().optional(),
  createdBefore: z.string().datetime().optional(),
  ...paginationQuerySchema,
});

export const createPinRequestSchema = z.object({
  title: z.string(),
  coordinates: z.string().nullable(),
  levelId: z.string().optional(),
  mappedinLocationId: z.string().optional(),
  urgent: z.boolean(),
  reportedById: z.string().optional(),
  description: z.string().optional(),
  assigneeId: z.string().nullable(),
  dueDateTime: z.string().datetime().nullable(),
  isPrivate: z.boolean().default(false),
  mediaIds: z.array(z.string()).optional(),
  departmentId: z.string().nullable().optional(),
  equipmentId: z.string().nullable().optional(),
  inventoryId: z.string().nullable().optional(),
  projectId: z.string().nullable().optional(),
  checklistItems: z.array(z.string()).optional(),
  recurrenceConfig: recurrenceConfigSchema,
  followerIds: z.array(z.string()).optional(),
  tags: z.string().optional(),
  groupId: z.string().nullable().optional(),
  creationPlatform: internalCreationPlatformSchema.optional(),
  aiAssisted: z.boolean().default(false),
  aiModel: z.string().optional(),
});

export const updatePinRequestSchema = createPinRequestSchema
  .omit({ assigneeId: true, checklistItems: true })
  .extend({
    type: z.string(),
    image: z.string(),
    deletedAt: z.string().datetime().nullable(),
    updateScope: updateScopeSchema,
  })
  .partial();

export const changePinStatusRequestSchema = z.object({
  status: pinStatusSchema,
  updateScope: updateScopeSchema.optional(),
});

export const assignPinRequestSchema = z.object({
  assigneeId: uuidSchema.nullable().optional(),
  departmentId: uuidSchema,
  updateScope: updateScopeSchema.optional(),
});

export const resolvePinRequestSchema = z.object({
  noteContent: z.string().optional().default(""),
  mediaIds: z.array(z.string()).optional().default([]),
  timeSpentMinutes: z.number().optional(),
  followerIds: z.array(z.string()).optional(),
});

export const cancelPinInstanceRequestSchema = z.object({
  reason: z.string().optional(),
});

export const bulkPinIdsRequestSchema = z.object({
  pinIds: z.array(uuidSchema).min(1).max(100),
});

export const createChecklistItemRequestSchema = z.object({
  pinId: z.string(),
  text: z.string().min(1),
  position: z.number(),
});

export const updateChecklistItemRequestSchema = z.object({
  text: z.string().optional(),
  done: z.boolean().optional(),
  position: z.number().optional(),
});

export const bulkChecklistItemSchema = z.object({
  text: z.string().min(1),
  position: z.number(),
});

export const bulkChecklistUpdateItemSchema = z.object({
  id: z.string(),
  text: z.string().optional(),
  position: z.number().optional(),
});

export const bulkUpdateChecklistRequestSchema = z.object({
  create: z.array(bulkChecklistItemSchema).optional().default([]),
  update: z.array(bulkChecklistUpdateItemSchema).optional().default([]),
  delete: z.array(z.string()).optional().default([]),
  updateScope: updateScopeSchema.optional(),
});

export const createFormFieldRequestSchema = z.object({
  pinId: z.string(),
  name: z.string().min(1),
  position: z.number(),
  required: z.boolean().optional().default(false),
});

export const updateFormFieldRequestSchema = z.object({
  name: z.string().optional(),
  required: z.boolean().optional(),
  position: z.number().optional(),
});

export const batchFormFieldSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1),
  position: z.number(),
  required: z.boolean().optional().default(false),
});

export const batchFormFieldsRequestSchema = z.object({
  fields: z.array(batchFormFieldSchema),
  updateScope: updateScopeSchema.optional(),
});

export const formFieldValueSchema = z.object({
  formFieldId: z.string(),
  value: z.string(),
});

export const submitFormFieldValuesRequestSchema = z.object({
  values: z.array(formFieldValueSchema),
});

export const updatePinFollowersRequestSchema = z.object({
  followerIds: z.array(z.string()),
  updateScope: updateScopeSchema.optional(),
});

export const createPinGroupRequestSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  pinIds: z.array(z.string()).optional(),
  includeSeriesPins: z.boolean().optional(),
});

export const updatePinGroupRequestSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional(),
  addPinIds: z.array(z.string()).optional(),
  removePinIds: z.array(z.string()).optional(),
  removeRecurrenceIds: z.array(z.string()).optional(),
  includeSeriesPins: z.boolean().optional(),
});

export const listPinGroupsQuerySchema = z.object({
  search: z.string().optional(),
  limit: z.coerce.number().min(0).default(50),
  offset: z.coerce.number().min(0).default(0),
});

export const getPinGroupQuerySchema = z.object({
  limit: z.coerce.number().min(0).default(20),
  offset: z.coerce.number().min(0).default(0),
});

export const suggestPinTagsRequestSchema = z.object({
  title: z.string(),
  description: z.string().optional(),
});

export const imageAnalysisContextSchema = z.enum(["pin", "recurring"]);

export const analyzePinImageRequestSchema = z.object({
  mediaId: z.string().uuid(),
  analysisContext: imageAnalysisContextSchema.default("pin"),
});

export const convertPinToIncidentRequestSchema = z.object({
  incidentType: incidentTypeSchema,
  incidentSubcategory: z.string().optional(),
  followerIds: z.array(z.string()).default([]),
});

export type PinStatus = z.infer<typeof pinStatusSchema>;
export type ActivePinStatusFilter = z.infer<typeof activePinStatusFilterSchema>;
export type PinOwnershipFilter = z.infer<typeof pinOwnershipFilterSchema>;
export type PinPriorityFilter = z.infer<typeof pinPriorityFilterSchema>;
export type RecurrenceFrequency = z.infer<typeof recurrenceFrequencySchema>;
export type UpdateScope = z.infer<typeof updateScopeSchema>;
export type { CreationPlatform, InternalCreationPlatform };
export type RecurrenceConfigInput = z.infer<typeof recurrenceConfigSchema>;
export type PinListQuery = z.infer<typeof pinListQuerySchema>;
export type PinSearchQuery = z.infer<typeof pinSearchQuerySchema>;
export type CreatePinRequest = z.input<typeof createPinRequestSchema>;
export type UpdatePinRequest = z.input<typeof updatePinRequestSchema>;
export type ChangePinStatusRequest = z.infer<
  typeof changePinStatusRequestSchema
>;
export type AssignPinRequest = z.infer<typeof assignPinRequestSchema>;
export type ResolvePinRequest = z.infer<typeof resolvePinRequestSchema>;
export type CancelPinInstanceRequest = z.infer<
  typeof cancelPinInstanceRequestSchema
>;
export type BulkPinIdsRequest = z.infer<typeof bulkPinIdsRequestSchema>;
export type CreateChecklistItemRequest = z.infer<
  typeof createChecklistItemRequestSchema
>;
export type UpdateChecklistItemRequest = z.infer<
  typeof updateChecklistItemRequestSchema
>;
export type BulkUpdateChecklistRequest = z.infer<
  typeof bulkUpdateChecklistRequestSchema
>;
export type CreateFormFieldRequest = z.infer<
  typeof createFormFieldRequestSchema
>;
export type UpdateFormFieldRequest = z.infer<
  typeof updateFormFieldRequestSchema
>;
export type BatchFormFieldsRequest = z.infer<
  typeof batchFormFieldsRequestSchema
>;
export type SubmitFormFieldValuesRequest = z.infer<
  typeof submitFormFieldValuesRequestSchema
>;
export type UpdatePinFollowersRequest = z.infer<
  typeof updatePinFollowersRequestSchema
>;
export type CreatePinGroupRequest = z.infer<typeof createPinGroupRequestSchema>;
export type UpdatePinGroupRequest = z.infer<typeof updatePinGroupRequestSchema>;
export type ListPinGroupsQuery = z.infer<typeof listPinGroupsQuerySchema>;
export type GetPinGroupQuery = z.infer<typeof getPinGroupQuerySchema>;
export type SuggestPinTagsRequest = z.infer<typeof suggestPinTagsRequestSchema>;
export type AnalyzePinImageRequest = z.infer<
  typeof analyzePinImageRequestSchema
>;
export type ImageAnalysisContext = z.infer<typeof imageAnalysisContextSchema>;
export type ConvertPinToIncidentRequest = z.infer<
  typeof convertPinToIncidentRequestSchema
>;

export interface ImageAnalysisResult {
  title: string;
  description: string;
  departmentId: string | null;
  checklistItems: string[];
  tags: string[];
  aiModel: string;
}

export interface OwnershipCounts {
  assigned: number;
  following: number;
  created: number;
  unassigned: number;
  team: number;
}

export type { PaginatedResponse } from "./common.js";
