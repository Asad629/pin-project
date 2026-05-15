"use client";

import { DepartmentIcon } from "@/components/shared/avatars/department-icon";
import { UserAvatar } from "@/components/shared/avatars/user-avatar";
import { Button } from "@/components/ui/button";
import { getFullName } from "@/lib/utils";
import type { Department, User } from "@pin/contracts/entities";
import Link from "next/link";

function FollowerDepartments({ follower }: { follower: User }) {
  const depts = (follower.departments || []).map(
    (d: Department & { department?: Department }) => d.department ?? d,
  );
  if (depts.length === 0) return null;

  if (depts.length === 1) {
    return (
      <span className="text-xs text-muted-foreground truncate max-w-24">
        {depts[0].name}
      </span>
    );
  }

  return (
    <div className="flex items-center -space-x-1">
      {depts.slice(0, 4).map((dept) => (
        <DepartmentIcon
          key={dept.id}
          department={dept}
          containerSize={16}
          size={9}
        />
      ))}
      {depts.length > 4 && (
        <span className="text-[10px] text-muted-foreground ml-1">
          +{depts.length - 4}
        </span>
      )}
    </div>
  );
}

interface ProjectFollowersSectionProps {
  followers: User[];
  onEditClick: () => void;
}

export function ProjectFollowersSection({
  followers,
  onEditClick,
}: ProjectFollowersSectionProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="text-sm font-medium">
          Followers
          <span className="ml-2 text-xs text-muted-foreground">
            {followers.length}
          </span>
        </div>
        <Button size="sm" variant="ghost" onClick={onEditClick}>
          Edit
        </Button>
      </div>

      {followers.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {followers.map((follower) => (
            <Link
              key={follower.id}
              href={`/users/${follower.id}`}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-border bg-surface hover:bg-muted/50 transition-all"
            >
              <UserAvatar user={follower} size={24} />
              <span className="text-sm font-medium text-foreground">
                {getFullName(follower)}
              </span>
              <FollowerDepartments follower={follower} />
            </Link>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">No followers yet</p>
      )}
    </div>
  );
}
