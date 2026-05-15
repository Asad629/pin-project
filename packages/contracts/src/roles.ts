import { z } from "zod";
import {
  baselinePermissionValues,
  permissionActionValues,
  roleDefaultOwnershipValues,
  roleScopeValues,
} from "./roles.values.js";

export {
  baselinePermissionValues,
  permissionActionValues,
  roleDefaultOwnershipValues,
  roleScopeValues,
} from "./roles.values.js";

export const permissionActionSchema = z.enum(permissionActionValues);
export const roleScopeSchema = z.enum(roleScopeValues);
export const roleDefaultOwnershipSchema = z.enum(roleDefaultOwnershipValues);

export const createRoleRequestSchema = z.object({
  name: z.string().min(1).max(100).trim(),
  description: z.string().max(500).optional(),
  permissions: z.array(permissionActionSchema).min(0),
  scope: roleScopeSchema,
  defaultOwnership: roleDefaultOwnershipSchema.optional(),
  notifyDepartmentPins: z.boolean().optional(),
});

export const updateRoleRequestSchema = z.object({
  name: z.string().min(1).max(100).trim().optional(),
  description: z.string().max(500).optional(),
  permissions: z.array(permissionActionSchema).min(0).optional(),
  scope: roleScopeSchema.optional(),
  defaultOwnership: roleDefaultOwnershipSchema.optional(),
  notifyDepartmentPins: z.boolean().optional(),
});

export type BaselinePermission = (typeof baselinePermissionValues)[number];
export type PermissionAction = z.infer<typeof permissionActionSchema>;
export type RoleScope = z.infer<typeof roleScopeSchema>;
export type RoleDefaultOwnership = z.infer<typeof roleDefaultOwnershipSchema>;
export type CreateRoleRequest = z.infer<typeof createRoleRequestSchema>;
export type UpdateRoleRequest = z.infer<typeof updateRoleRequestSchema>;
