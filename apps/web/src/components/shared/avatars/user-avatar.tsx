"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getFullName } from "@/lib/utils";
import type { Department } from "@pin/contracts/entities";
import { DepartmentIcon } from "./department-icon";

const AVATAR_COLOR = "#64748B";

interface AvatarUser {
  firstName: string;
  lastName: string;
  profilePicture?: string | null;
}

interface UserAvatarProps {
  user?: AvatarUser | null;
  department?: Department | null;
  size?: number;
  fontSize?: number;
  className?: string;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function UserAvatar({
  user,
  department,
  size = 32,
  fontSize,
  className = "",
}: UserAvatarProps) {
  if (user) {
    return (
      <div className={`relative inline-block ${className}`}>
        <Avatar
          key={user.profilePicture || "no-pic"}
          className="shrink-0"
          style={{
            width: size,
            height: size,
          }}
        >
          {user.profilePicture ? (
            <AvatarImage src={user.profilePicture} alt={getFullName(user)} />
          ) : null}
          <AvatarFallback
            delayMs={0}
            className="text-white font-semibold"
            style={{
              backgroundColor: AVATAR_COLOR,
              fontSize: fontSize ?? Math.round(size * 0.45),
            }}
          >
            {getInitials(getFullName(user))}
          </AvatarFallback>
        </Avatar>
      </div>
    );
  }

  if (department) {
    return (
      <DepartmentIcon
        department={department}
        containerSize={size}
        size={size * 0.6}
        className={className}
      />
    );
  }

  return null;
}
