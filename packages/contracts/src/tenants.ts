import { z } from "zod";

export const tenantLevelRequestSchema = z.object({
  mappedinId: z.string(),
  name: z.string(),
  shortName: z.string().nullable().optional(),
  sortOrder: z.number(),
  isDefault: z.boolean().optional(),
});

export const updateTenantSettingsRequestSchema = z.object({
  showDispatchCallOption: z.boolean().optional(),
  dispatchPhoneNumber: z.string().nullable().optional(),
  defaultQrDepartmentId: z.string().nullable().optional(),
});

export const createTenantRequestSchema = z.object({
  name: z.string(),
  code: z.string(),
  logoUrl: z.string().nullable().optional(),
  mappedInClientId: z.string(),
  mappedInClientSecret: z.string(),
  mappedInMapId: z.string(),
  active: z.boolean().default(true),
  plan: z.string().default("standard"),
  timezone: z.string().default("America/New_York"),
  showDispatchCallOption: z.boolean().default(false),
  dispatchPhoneNumber: z.string().nullable().optional(),
  adminUser: z.object({
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    email: z.string().email(),
  }),
});

export const updateTenantRequestSchema = z.object({
  name: z.string().optional(),
  code: z.string().optional(),
  logoUrl: z.string().nullable().optional(),
  mappedInMapId: z.string().optional(),
  mappedInClientId: z.string().optional(),
  mappedInClientSecret: z.string().optional(),
  active: z.boolean().optional(),
  plan: z.string().optional(),
  timezone: z.string().optional(),
  showDispatchCallOption: z.boolean().optional(),
  dispatchPhoneNumber: z.string().nullable().optional(),
  mapDefaultBearing: z.number().optional(),
  mapDefaultZoom: z.number().optional(),
  mapDefaultPitch: z.number().optional(),
  mapMinZoom: z.number().optional(),
  levels: z.array(tenantLevelRequestSchema).optional(),
});

export type TenantLevelRequest = z.infer<typeof tenantLevelRequestSchema>;
export type UpdateTenantSettingsRequest = z.infer<
  typeof updateTenantSettingsRequestSchema
>;
export type CreateTenantRequest = z.input<typeof createTenantRequestSchema>;
export type UpdateTenantRequest = z.input<typeof updateTenantRequestSchema>;

export interface PlatformAuditLogEntry {
  id: string;
  actorId: string;
  actorName: string;
  actorEmail: string;
  action: string;
  resource: string;
  resourceId?: string | null;
  resourceName?: string | null;
  data?: unknown;
  ipAddress?: string | null;
  occurredAt: string;
  message?: string;
}

export interface SyncTenantLevelsResponse {
  levels: TenantLevelRequest[];
  message?: string;
}
