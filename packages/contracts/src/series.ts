import { z } from "zod";
import { recurrenceFrequencySchema } from "./pins.js";

export const seriesEndTypeValues = [
  "immediately",
  "specific_date",
  "occurrences",
] as const;

export const seriesInstanceFilterValues = [
  "active",
  "scheduled",
  "overdue",
  "completed",
  "cancelled",
] as const;

export const hourlyTopOfHourSchema = z
  .string()
  .regex(
    /^([01]\d|2[0-3]):00$/,
    "Time must be in HH:00 format (top of hour only)",
  );

export const timeOfDaySchema = z
  .string()
  .regex(/^([0-1][0-9]|2[0-3]):[0-5][0-9]$/, "Time must be in HH:mm format");

const splitCsv = (val?: string) => val?.split(",").filter(Boolean);

export const seriesListQuerySchema = z.object({
  active: z
    .enum(["true", "false"])
    .optional()
    .transform((val) => (val === undefined ? undefined : val === "true")),
  status: z.string().optional().transform(splitCsv),
  frequency: z.string().optional().transform(splitCsv),
  departmentId: z.string().optional().transform(splitCsv),
  search: z.string().optional(),
  limit: z.coerce.number().int().min(0).default(50),
  offset: z.coerce.number().int().min(0).default(0),
});

export const seriesTimelineQuerySchema = z.object({
  frequency: z.string().optional().transform(splitCsv),
  departmentId: z.string().optional().transform(splitCsv),
});

export const updateSeriesTemplateRequestSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().nullable().optional(),
  assigneeId: z.string().nullable().optional(),
  departmentId: z.string().optional(),
  locationId: z.string().nullable().optional(),
  equipmentId: z.string().nullable().optional(),
  urgent: z.boolean().optional(),
  isPrivate: z.boolean().optional(),
  coordinates: z.string().nullable().optional(),
  levelId: z.string().nullable().optional(),
  mappedinLocationId: z.string().nullable().optional(),
  followerIds: z.array(z.string()).optional(),
  checklistItems: z.array(z.string()).optional(),
  formFields: z
    .array(
      z.object({
        name: z.string(),
        position: z.number(),
        required: z.boolean(),
      }),
    )
    .optional(),
});

export const updateSeriesFollowersRequestSchema = z.object({
  followerIds: z.array(z.string()),
});

export const endSeriesRequestSchema = z.object({
  endType: z.enum(seriesEndTypeValues),
  endDate: z.string().datetime().optional(),
  occurrencesCount: z.number().int().min(1).optional(),
});

export const deleteSeriesRequestSchema = z.object({
  cancelOpenInstances: z.boolean(),
});

export const updateSeriesScheduleRequestSchema = z.object({
  timeOfDay: timeOfDaySchema,
  effectiveDate: z.string().datetime(),
  newCreationDate: z.string().datetime().optional(),
  newDaysToComplete: z.number().int().min(0).max(365).optional(),
});

const baseCloneRecurrenceFields = {
  time: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Time must be in HH:MM format"),
  firstOccurrenceDate: z.string().datetime().nullable().optional(),
  daysToComplete: z.number().int().min(0).max(365).optional(),
  hourlyStartTime: hourlyTopOfHourSchema.optional(),
  hourlyEndTime: hourlyTopOfHourSchema.optional(),
  endDateTime: z.string().datetime().nullable().optional(),
  timezone: z.string().optional(),
};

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

export const cloneRecurrenceSchema = z
  .object({
    frequency: recurrenceFrequencySchema,
    ...baseCloneRecurrenceFields,
  })
  .refine(hourlyTimeRefinement, {
    message: "Start time and end time cannot be the same",
  });

export const cloneSeriesRequestSchema = z.object({
  title: z.string().min(1),
  location: z
    .object({
      coordinates: z.string().optional(),
      locationName: z.string().optional(),
      mappedinLocationId: z.string().optional(),
      levelId: z.string().optional(),
      levelName: z.string().optional(),
    })
    .nullable()
    .optional(),
  equipmentId: z.string().nullable().optional(),
  assignee: z
    .object({
      userId: z.string().optional(),
      userName: z.string().optional(),
      departmentId: z.string().optional(),
      departmentName: z.string().optional(),
    })
    .nullable()
    .optional(),
  recurrence: cloneRecurrenceSchema,
  checklistItems: z.array(z.string()).optional(),
});

export const seriesInstancesQuerySchema = z.object({
  filter: z.enum(seriesInstanceFilterValues).optional(),
  limit: z.coerce.number().int().min(0).optional(),
  offset: z.coerce.number().int().min(0).optional(),
});

export const setRecurrenceGroupRequestSchema = z.object({
  groupId: z.string().nullable(),
});

export type SeriesListQuery = z.infer<typeof seriesListQuerySchema>;
export type SeriesTimelineQuery = z.infer<typeof seriesTimelineQuerySchema>;
export type SeriesEndType = (typeof seriesEndTypeValues)[number];
export type SeriesInstanceFilter = (typeof seriesInstanceFilterValues)[number];
export type UpdateSeriesTemplateRequest = z.infer<
  typeof updateSeriesTemplateRequestSchema
>;
export type UpdateSeriesFollowersRequest = z.infer<
  typeof updateSeriesFollowersRequestSchema
>;
export type EndSeriesRequest = z.infer<typeof endSeriesRequestSchema>;
export type DeleteSeriesRequest = z.infer<typeof deleteSeriesRequestSchema>;
export type UpdateSeriesScheduleRequest = z.infer<
  typeof updateSeriesScheduleRequestSchema
>;
export type CloneRecurrenceInput = z.infer<typeof cloneRecurrenceSchema>;
export type CloneSeriesRequest = z.infer<typeof cloneSeriesRequestSchema>;
export type SeriesInstancesQuery = z.infer<typeof seriesInstancesQuerySchema>;
export type SetRecurrenceGroupRequest = z.infer<
  typeof setRecurrenceGroupRequestSchema
>;
