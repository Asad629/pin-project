import { z } from "zod";
import { paginationQuerySchema, uuidSchema } from "./common.js";

export const locationListQuerySchema = z.object({
  building: z.string().optional(),
  levelId: z.string().optional(),
  ...paginationQuerySchema,
});

export const createLocationRequestSchema = z.object({
  name: z.string().min(1),
  mappedinLocationId: z.string().min(1),
  levelIds: z.array(z.string()).min(1),
  building: z.string().optional(),
});

export const updateLocationRequestSchema = z.object({
  building: z.string().nullable().optional(),
});

export const createEmergencyContactRequestSchema = z.object({
  name: z.string().optional(),
  title: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional().or(z.literal("")),
});

export const updateEmergencyContactRequestSchema = z.object({
  name: z.string().nullable().optional(),
  title: z.string().nullable().optional(),
  phone: z.string().nullable().optional(),
  email: z.string().email().nullable().optional().or(z.literal("")),
});

export const setLocationAutoFollowUsersRequestSchema = z.object({
  userIds: z.array(uuidSchema),
});

export type LocationListQuery = z.infer<typeof locationListQuerySchema>;
export type CreateLocationRequest = z.infer<typeof createLocationRequestSchema>;
export type UpdateLocationRequest = z.infer<typeof updateLocationRequestSchema>;
export type CreateEmergencyContactRequest = z.infer<
  typeof createEmergencyContactRequestSchema
>;
export type UpdateEmergencyContactRequest = z.infer<
  typeof updateEmergencyContactRequestSchema
>;
export type SetLocationAutoFollowUsersRequest = z.infer<
  typeof setLocationAutoFollowUsersRequestSchema
>;
