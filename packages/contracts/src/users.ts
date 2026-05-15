import { z } from "zod";
import { relatedPinsQuerySchema, uuidSchema } from "./common.js";

export const userPinTypeValues = ["assigned", "created"] as const;
export const pushTokenPlatformValues = ["ios", "android"] as const;

export const userPinTypeSchema = z.enum(userPinTypeValues);
export const pushTokenPlatformSchema = z.enum(pushTokenPlatformValues);

export const userListQuerySchema = z.object({
  q: z.string().optional(),
  limit: z.coerce.number().int().min(0).optional(),
  offset: z.coerce.number().int().min(0).optional(),
  departmentIds: z
    .string()
    .transform((s) => s.split(",").filter(Boolean))
    .optional(),
  roleId: z.string().optional(),
});

export const userSearchQuerySchema = z.object({
  query: z.string().optional().default(""),
  limit: z.coerce.number().int().min(1).default(10),
});

export const userPinsQuerySchema = relatedPinsQuerySchema.extend({
  type: userPinTypeSchema.optional(),
});

export const updateUserRequestSchema = z
  .object({
    firstName: z.string().min(1).trim(),
    lastName: z.string().min(1).trim(),
    email: z.string(),
    phone: z.string().or(z.null()),
    roleId: uuidSchema,
    departmentIds: z.array(z.string()),
    profilePicture: z.string().nullable().optional(),
    doNotDisturb: z.boolean(),
    dndScheduleEnabled: z.boolean(),
    dndScheduleStart: z
      .string()
      .regex(/^\d{2}:\d{2}$/)
      .nullable(),
    dndScheduleEnd: z
      .string()
      .regex(/^\d{2}:\d{2}$/)
      .nullable(),
    dndScheduleDays: z.array(z.number().int().min(0).max(6)),
  })
  .partial()
  .refine(
    (data) =>
      data.firstName ||
      data.lastName ||
      data.email ||
      data.phone ||
      data.roleId ||
      data.departmentIds ||
      data.profilePicture !== undefined ||
      data.doNotDisturb !== undefined ||
      data.dndScheduleEnabled !== undefined ||
      data.dndScheduleStart !== undefined ||
      data.dndScheduleEnd !== undefined ||
      data.dndScheduleDays,
    "at least one property should be filled in to update.",
  );

export const setUserAutoFollowLocationsRequestSchema = z.object({
  locationIds: z.array(uuidSchema),
});

export const bulkAssignAutoFollowLocationsRequestSchema = z.object({
  userIds: z.array(uuidSchema).min(1).max(500),
  locationIds: z.array(uuidSchema).min(1).max(500),
});

export const registerPushTokenRequestSchema = z.object({
  userId: uuidSchema,
  token: z.string().min(1),
  platform: pushTokenPlatformSchema,
  osVersion: z.string().optional(),
  appVersion: z.string().optional(),
  deviceModel: z.string().optional(),
});

export const pushTokenParamsSchema = z.object({
  token: z.string().min(1),
});

export type UserPinType = z.infer<typeof userPinTypeSchema>;
export type PushTokenPlatform = z.infer<typeof pushTokenPlatformSchema>;
export type UserListQuery = z.infer<typeof userListQuerySchema>;
export type UserSearchQuery = z.infer<typeof userSearchQuerySchema>;
export type UserPinsQuery = z.infer<typeof userPinsQuerySchema>;
export type UpdateUserRequest = z.infer<typeof updateUserRequestSchema>;
export type SetUserAutoFollowLocationsRequest = z.infer<
  typeof setUserAutoFollowLocationsRequestSchema
>;
export type BulkAssignAutoFollowLocationsRequest = z.infer<
  typeof bulkAssignAutoFollowLocationsRequestSchema
>;
export type RegisterPushTokenRequest = z.infer<
  typeof registerPushTokenRequestSchema
>;
