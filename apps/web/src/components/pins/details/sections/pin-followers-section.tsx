import { DepartmentIcon } from "@/components/shared/avatars/department-icon";
import { UserAvatar } from "@/components/shared/avatars/user-avatar";
import { Button } from "@/components/ui/button";
import { getFullName } from "@/lib/utils";
import type { Department, Pin, User } from "@pin/contracts/entities";
import Link from "next/link";
import { DetailSection } from "./detail-section";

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

interface PinFollowersSectionProps {
  pin: Pin;
  onEditClick: () => void;
}

export function PinFollowersSection({
  pin,
  onEditClick,
}: PinFollowersSectionProps) {
  return (
    <DetailSection
      title="Followers"
      count={pin.followers?.length || 0}
      action={
        <Button size="sm" variant="ghost" onClick={onEditClick}>
          Edit
        </Button>
      }
    >
      {pin.followers && pin.followers.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {pin.followers.map((follower) => (
            <Link
              key={follower.id}
              href={`/users/${follower.id}`}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-border bg-surface hover:bg-muted/50 hover:border-border transition-all"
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
    </DetailSection>
  );
}
