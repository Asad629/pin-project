"use client";

import { cn, getFullName } from "@/lib/utils";
import type { User } from "@pin/contracts/entities";
import { UserAvatar } from "./user-avatar";

interface UserAvatarsStackProps {
  users: User[];
  maxVisible?: number;
  size?: number;
  className?: string;
}

export function UserAvatarsStack({
  users,
  maxVisible = 4,
  size = 28,
  className,
}: UserAvatarsStackProps) {
  const visible = users.slice(0, maxVisible);
  const remainingCount = users.length - maxVisible;

  if (users.length === 0) return null;

  return (
    <div className={cn("flex -space-x-2 isolate", className)}>
      {visible.map((user, index) => (
        <div
          key={user.id}
          className="border-2 border-background rounded-full"
          style={{ zIndex: index + 1 }}
          title={getFullName(user)}
        >
          <UserAvatar user={user} size={size} />
        </div>
      ))}
      {remainingCount > 0 && (
        <div
          className="rounded-full flex items-center justify-center border-2 border-background bg-muted text-muted-foreground text-xs font-medium"
          style={{ width: size + 4, height: size + 4, zIndex: maxVisible + 1 }}
        >
          +{remainingCount}
        </div>
      )}
    </div>
  );
}
