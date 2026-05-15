"use client";

import { RoleDetailView } from "@/components/roles/role-detail-view";
import type { User } from "@pin/contracts/entities";

interface UserRoleTabProps {
  user: User;
}

export function UserRoleTab({ user }: UserRoleTabProps) {
  return <RoleDetailView role={user.role} />;
}
