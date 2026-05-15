import { z } from "zod";
import {
  closeWithNoteRequestSchema,
  internalCreationPlatformSchema,
  paginationQuerySchema,
} from "./common.js";
import {
  incidentReportPersonRoleValues,
  incidentStatusValues,
  incidentTypeValues,
} from "./incidents.values.js";

export {
  incidentLogActionValues,
  incidentReportPersonRoleValues,
  incidentStatusValues,
  incidentTypeValues,
} from "./incidents.values.js";

export const incidentTypeSchema = z.enum(incidentTypeValues);
export const incidentStatusSchema = z.enum(incidentStatusValues);
export const incidentReportPersonRoleSchema = z.enum(
  incidentReportPersonRoleValues,
);

export const incidentListQuerySchema = z.object({
  status: incidentStatusSchema.optional(),
  incidentType: incidentTypeSchema.optional(),
  incidentSubcategory: z.string().optional(),
  levelId: z.string().optional(),
  createdAfter: z.string().datetime().optional(),
  createdBefore: z.string().datetime().optional(),
  reportedById: z.string().optional(),
  ...paginationQuerySchema,
});

export const incidentSearchQuerySchema = z.object({
  q: z.string().optional(),
  createdAfter: z.string().datetime().optional(),
  createdBefore: z.string().datetime().optional(),
  ...paginationQuerySchema,
});

export const createIncidentRequestSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  coordinates: z.string().nullable().optional(),
  levelId: z.string().optional(),
  mappedinLocationId: z.string().optional(),
  reportedById: z.string().optional(),
  incidentType: incidentTypeSchema,
  incidentSubcategory: z.string().min(1),
  timeOfCall: z.string().datetime().nullable().optional(),
  notes: z.string().nullable().optional(),
  equipmentId: z.string().nullable().optional(),
  mediaIds: z.array(z.string()).optional(),
  followerIds: z.array(z.string()).optional(),
  assigneeId: z.string().optional(),
  creationPlatform: internalCreationPlatformSchema.optional(),
});

export const updateIncidentRequestSchema = z.object({
  title: z.string().optional(),
  description: z.string().optional(),
  coordinates: z.string().nullable().optional(),
  levelId: z.string().optional(),
  mappedinLocationId: z.string().optional(),
  notes: z.string().nullable().optional(),
  equipmentId: z.string().nullable().optional(),
  assigneeId: z.string().nullable().optional(),
});

export const updateIncidentReportRequestSchema = z.object({
  incidentSubcategory: z.string().nullable().optional(),
  timeOfCall: z.string().datetime().nullable().optional(),
  dispatched: z.string().datetime().nullable().optional(),
  onScene: z.string().datetime().nullable().optional(),
  cleared: z.string().datetime().nullable().optional(),
  notes: z.string().nullable().optional(),
});

export const incidentReportPersonSchema = z.object({
  role: incidentReportPersonRoleSchema,
  name: z.string().min(1),
  phone: z.string().optional().nullable(),
  email: z
    .string()
    .email("Invalid email address")
    .optional()
    .nullable()
    .or(z.literal("")),
  otherInformation: z.string().optional().nullable(),
});

export const incidentReportFieldsSchema = z.object({
  incidentDetails: z.string().optional().nullable(),
  timeOfIncident: z
    .string()
    .datetime()
    .optional()
    .nullable()
    .transform((val) => (val ? new Date(val) : val)),
  cctvFootageBookmarked: z.boolean().optional().default(false),
  partiesNotified: z.string().optional().nullable(),
  lawEnforcementNeeded: z.boolean().optional().default(false),
  trespassNoticeIssued: z.boolean().optional().default(false),
  vehicleDescription: z.string().optional().nullable(),
  vehicleState: z.string().optional().nullable(),
  vehiclePlateNumber: z.string().optional().nullable(),
  propertyDamageItems: z.string().optional().nullable(),
  propertyDamageValue: z.string().optional().nullable(),
  transportedToHospital: z.boolean().optional().default(false),
  signedRMA: z.boolean().optional().default(false),
  officerName: z.string().optional().nullable(),
  officerBadgeNumber: z.string().optional().nullable(),
  persons: z.array(incidentReportPersonSchema).optional().default([]),
});

export const createIncidentReportRequestSchema = incidentReportFieldsSchema;
export const updateIncidentReportItemRequestSchema =
  incidentReportFieldsSchema.partial();

export const changeIncidentStatusRequestSchema = z.object({
  status: incidentStatusSchema,
});

export const closeIncidentRequestSchema = closeWithNoteRequestSchema;

export type IncidentType = z.infer<typeof incidentTypeSchema>;
export type IncidentStatus = z.infer<typeof incidentStatusSchema>;
export type IncidentReportPersonRole = z.infer<
  typeof incidentReportPersonRoleSchema
>;
export type IncidentListQuery = z.infer<typeof incidentListQuerySchema>;
export type IncidentSearchQuery = z.infer<typeof incidentSearchQuerySchema>;
export type CreateIncidentRequest = z.infer<typeof createIncidentRequestSchema>;
export type UpdateIncidentRequest = z.infer<typeof updateIncidentRequestSchema>;
export type UpdateIncidentReportRequest = z.infer<
  typeof updateIncidentReportRequestSchema
>;
export type IncidentReportPersonRequest = z.input<
  typeof incidentReportPersonSchema
>;
export type CreateIncidentReportRequest = z.input<
  typeof createIncidentReportRequestSchema
>;
export type UpdateIncidentReportItemRequest = z.input<
  typeof updateIncidentReportItemRequestSchema
>;
export type ChangeIncidentStatusRequest = z.infer<
  typeof changeIncidentStatusRequestSchema
>;
export type CloseIncidentRequest = z.input<typeof closeIncidentRequestSchema>;
