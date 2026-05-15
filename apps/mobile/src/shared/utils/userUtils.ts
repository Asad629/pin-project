import type { User } from "@pin/contracts/entities";

export const getRoleDisplayName = (role?: User["role"]): string => {
  return role?.name ?? "User";
};
