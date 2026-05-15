"use client";

import { headerButtonStyles } from "@/components/shared/header-button";
import { useHasPermission } from "@/hooks/use-auth-access";
import type { PermissionAction } from "@pin/contracts/roles";
import { Plus } from "lucide-react";
import Link from "next/link";

interface AdminActionLinkProps {
  href: string;
  label: string;
  color: Parameters<typeof headerButtonStyles>[0];
  permission?: PermissionAction;
}

export function AdminActionLink({
  href,
  label,
  color,
  permission = "users.write",
}: AdminActionLinkProps) {
  const hasPermission = useHasPermission(permission);
  if (!hasPermission) return null;

  return (
    <div className="ml-auto">
      <Link href={href} className={headerButtonStyles(color)}>
        <Plus className="h-3.5 w-3.5" />
        {label}
      </Link>
    </div>
  );
}
