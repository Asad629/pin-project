import { z } from "zod";

const codeRegex = /^[a-z0-9-]+$/;

export const createOrgSchema = z.object({
  name: z.string().min(1, "Name is required"),
  code: z
    .string()
    .min(1, "Code is required")
    .regex(codeRegex, "Code must be lowercase alphanumeric with dashes"),
  plan: z.string().min(1, "Plan is required"),
  timezone: z.string().min(1, "Timezone is required"),
  mappedInMapId: z.string().min(1, "Map ID is required"),
  mappedInClientId: z.string().min(1, "Client ID is required"),
  mappedInClientSecret: z.string().min(1, "Client Secret is required"),
  adminUser: z.object({
    firstName: z.string().min(1, "First name is required"),
    lastName: z.string().min(1, "Last name is required"),
    email: z.string().email("Invalid email address"),
  }),
});

export const updateOrgSchema = z.object({
  name: z.string().min(1, "Name is required"),
  code: z
    .string()
    .min(1, "Code is required")
    .regex(codeRegex, "Code must be lowercase alphanumeric with dashes"),
  plan: z.string().min(1, "Plan is required"),
  timezone: z.string().min(1, "Timezone is required"),
  active: z.boolean(),
  mappedInMapId: z.string().min(1, "Map ID is required"),
  mappedInClientId: z.string().min(1, "Client ID is required"),
  mappedInClientSecret: z.string().optional(),
});

export const orgDetailsSchema = z.object({
  name: z.string().min(1, "Name is required"),
  code: z.string().min(1, "Code is required"),
  plan: z.string().min(1, "Plan is required"),
  timezone: z.string().min(1, "Timezone is required"),
  active: z.boolean(),
  logoUrl: z.string().nullable().optional(),
});

export const mappedInSchema = z.object({
  mappedInMapId: z.string().min(1, "Map ID is required"),
  mappedInClientId: z.string().min(1, "Client ID is required"),
  mappedInClientSecret: z.string().optional(),
  mapDefaultBearing: z.string().optional(),
  mapDefaultZoom: z.string().optional(),
  mapDefaultPitch: z.string().optional(),
  mapMinZoom: z.string().optional(),
});

export type CreateOrgFormData = z.infer<typeof createOrgSchema>;
export type UpdateOrgFormData = z.infer<typeof updateOrgSchema>;
export type OrgDetailsFormData = z.infer<typeof orgDetailsSchema>;
export type MappedInFormData = z.infer<typeof mappedInSchema>;
