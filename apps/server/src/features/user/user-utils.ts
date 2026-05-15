import type { Department, Role, User } from "@pin/database/generated/client";

export type UserWithRelations = User & {
  departments: Department[];
  role: Role;
};

export function formatUserResponse(user: UserWithRelations) {
  return {
    ...user,
    role: {
      id: user.role.id,
      name: user.role.name,
      description: user.role.description,
      scope: user.role.scope,
      defaultOwnership: user.role.defaultOwnership,
      permissions: user.role.permissions,
      isLocked: user.role.isLocked,
      notifyDepartmentPins: user.role.notifyDepartmentPins,
    },
  };
}
