import { z } from "zod";
import { uuidSchema } from "./common.js";
import type { Tenant, User } from "./entities.js";

export const registerUserProfileSchema = z.object({
  firstName: z.string().min(1).trim(),
  lastName: z.string().min(1).trim(),
  email: z.string(),
  phone: z.string().optional(),
  roleId: uuidSchema,
  departmentIds: z.array(z.string()),
});

export const checkEmailRequestSchema = z.object({
  email: z.string().email(),
  sendOTP: z.boolean().optional(),
});

export const registerUserRequestSchema = z.object({
  user: registerUserProfileSchema,
});

export const loginWithEmailRequestSchema = z.object({
  email: z.string(),
  password: z.string(),
});

export const selectTenantRequestSchema = z.object({
  selectionToken: z.string(),
  tenantId: uuidSchema,
});

export const switchTenantRequestSchema = z.object({
  tenantId: uuidSchema,
  refreshToken: z.string(),
});

export const emailRequestSchema = z.object({
  email: z.string(),
});

export const verifyResetTokenRequestSchema = z.object({
  email: z.string(),
  resetToken: z.string(),
});

export const confirmPasswordResetRequestSchema = z.object({
  email: z.string(),
  newPassword: z.string().min(8, "Password must be at least 8 characters"),
  resetToken: z.string(),
});

export const refreshTokenRequestSchema = z.object({
  refreshToken: z.string(),
});

export const logoutRequestSchema = refreshTokenRequestSchema.extend({
  accessToken: z.string().optional(),
});

export type RegisterUserProfile = z.infer<typeof registerUserProfileSchema>;
export type CheckEmailRequest = z.infer<typeof checkEmailRequestSchema>;
export type RegisterUserRequest = z.infer<typeof registerUserRequestSchema>;
export type LoginWithEmailRequest = z.infer<typeof loginWithEmailRequestSchema>;
export type SelectTenantRequest = z.infer<typeof selectTenantRequestSchema>;
export type SwitchTenantRequest = z.infer<typeof switchTenantRequestSchema>;
export type EmailRequest = z.infer<typeof emailRequestSchema>;
export type VerifyResetTokenRequest = z.infer<
  typeof verifyResetTokenRequestSchema
>;
export type ConfirmPasswordResetRequest = z.infer<
  typeof confirmPasswordResetRequestSchema
>;
export type RefreshTokenRequest = z.infer<typeof refreshTokenRequestSchema>;
export type LogoutRequest = z.infer<typeof logoutRequestSchema>;

export interface AuthResponse {
  data?: {
    accessToken?: string;
    refreshToken?: string;
    user?: User;
    tenant?: Tenant;
    requiresTenantSelection?: boolean;
    selectionToken?: string;
    tenants?: Array<Pick<Tenant, "id" | "code" | "name" | "logoUrl">>;
  };
  message?: string;
  error?: string;
  code?: string;
}

export interface CheckEmailResponse {
  data?: { hasPassword: boolean };
  error?: string;
}

export interface FacilityOption {
  id: string;
  name: string;
  logoUrl?: string | null;
  isCurrent: boolean;
}

export interface FacilitiesResponse {
  data: FacilityOption[];
}

export interface RefreshTokenResponse {
  data?: {
    accessToken: string;
    refreshToken: string;
  };
  error?: string;
}
