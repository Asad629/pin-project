import { DepartmentIcon } from "@/components/shared/avatars/department-icon";
import { UserAvatar } from "@/components/shared/avatars/user-avatar";
import { Button } from "@/components/ui/button";
import { useHasPermission } from "@/hooks/use-auth-access";
import { useAuthStore } from "@/lib/stores/auth-store";
import { getFullName } from "@/lib/utils";
import type { Pin } from "@pin/contracts/entities";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { DetailSection } from "./detail-section";

interface PinAssignmentSectionProps {
  pin: Pin;
  onReassignClick: () => void;
  onClaimClick: () => void;
}

export function PinAssignmentSection({
  pin,
  onReassignClick,
  onClaimClick,
}: PinAssignmentSectionProps) {
  const canReassign = useHasPermission("pins.reassign");
  const currentUserId = useAuthStore((state) => state.user?.id);
  const isAssignedToMe = pin.assignee?.id === currentUserId;

  let action: React.ReactNode | undefined;
  if (canReassign) {
    action = (
      <Button size="sm" variant="ghost" onClick={onReassignClick}>
        Reassign
      </Button>
    );
  } else if (!isAssignedToMe) {
    action = (
      <button
        onClick={onClaimClick}
        className="inline-flex items-center text-xs font-medium px-2.5 py-1 rounded-full bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-500/30 hover:bg-blue-500/25 transition-colors"
      >
        Assign to me
      </button>
    );
  }

  return (
    <DetailSection
      title="Assigned to"
      headerClassName="text-muted-foreground font-normal"
      action={action}
    >
      {pin.assignee ? (
        <Link
          href={`/users/${pin.assignee.id}`}
          className="flex items-center justify-between hover:bg-muted/50 -mx-4 -mb-2 px-4 py-2 rounded-b-lg transition-colors"
        >
          <div className="flex items-center gap-4 flex-1 min-w-0">
            <div className="shrink-0">
              <UserAvatar
                user={pin.assignee}
                department={pin.department}
                size={40}
              />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-base font-medium text-foreground leading-tight">
                {getFullName(pin.assignee)}
              </div>
              {pin.department && (
                <div className="text-xs text-muted-foreground mt-0.5">
                  {pin.department.name}
                </div>
              )}
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-muted-foreground/70 shrink-0" />
        </Link>
      ) : pin.department ? (
        <div className="flex items-center gap-4 -mx-4 -mb-2 px-4 py-2 rounded-b-lg">
          <div className="shrink-0">
            <DepartmentIcon
              department={pin.department}
              size={18}
              containerSize={40}
            />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-base font-medium text-foreground leading-tight">
              {pin.department.name}
            </div>
            <div className="text-xs text-muted-foreground mt-0.5">
              Department
            </div>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
            <span className="text-muted-foreground/70 text-xs">?</span>
          </div>
          <span className="text-sm text-muted-foreground">Unassigned</span>
        </div>
      )}
    </DetailSection>
  );
}
