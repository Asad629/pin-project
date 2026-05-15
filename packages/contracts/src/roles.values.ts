export const baselinePermissionValues = [
  "pins.read",
  "users.read",
  "departments.read",
  "locations.read",
] as const;

export const permissionActionValues = [
  ...baselinePermissionValues,
  "pins.write",
  "pins.reassign",
  "pins.delete",
  "equipment.read",
  "equipment.write",
  "equipment.delete",
  "inventory.read",
  "inventory.write",
  "inventory.delete",
  "incidents.read",
  "incidents.write",
  "incidents.close",
  "users.write",
  "users.delete",
  "departments.write",
  "departments.delete",
  "locations.write",
  "analytics.read",
  "chat.broadcast",
  "settings.write",
] as const;

export const roleScopeValues = ["OWN", "TEAMS", "ALL"] as const;
export const roleDefaultOwnershipValues = [
  "assigned",
  "following",
  "team",
] as const;

export type BaselinePermission = (typeof baselinePermissionValues)[number];
export type PermissionAction = (typeof permissionActionValues)[number];
export type RoleScope = (typeof roleScopeValues)[number];
export type RoleDefaultOwnership = (typeof roleDefaultOwnershipValues)[number];
