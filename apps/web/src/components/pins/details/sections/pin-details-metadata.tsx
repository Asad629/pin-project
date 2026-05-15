import { DepartmentIcon } from "@/components/shared/avatars/department-icon";
import { UserAvatar } from "@/components/shared/avatars/user-avatar";
import { DueDateBadge } from "@/components/shared/badges/due-date-badge";
import { useAuthStore } from "@/lib/stores/auth-store";
import { formatDateAtTime, getFullName } from "@/lib/utils";
import type { Pin } from "@pin/contracts/entities";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { DetailSection } from "./detail-section";

interface PinDetailsMetadataProps {
  pin: Pin;
  onDueDateOpen: () => void;
}

export function PinDetailsMetadata({
  pin,
  onDueDateOpen,
}: PinDetailsMetadataProps) {
  const tenant = useAuthStore((state) => state.tenant);
  const timezone = tenant?.timezone || "America/New_York";
  return (
    <DetailSection title="Details">
      <div className="divide-y divide-border">
        {pin.externalReporterEmail || pin.externalReporterName ? (
          <div className="py-3 first:pt-0 -mx-4 px-4">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs text-muted-foreground">Reporter</span>
              <span className="text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                External
              </span>
            </div>
            <div>
              {pin.externalReporterName && (
                <span className="text-sm text-foreground block">
                  {pin.externalReporterName}
                </span>
              )}
              {pin.externalReporterEmail && (
                <span className="text-xs text-muted-foreground block">
                  {pin.externalReporterEmail}
                </span>
              )}
            </div>
          </div>
        ) : (
          <Link
            href={pin.reportedBy ? `/users/${pin.reportedBy.id}` : "#"}
            className={`${
              pin.source !== "USER" ? "disabled" : ""
            } py-3 first:pt-0 flex items-center justify-between hover:bg-muted/50 -mx-4 px-4 transition-colors`}
            aria-disabled={pin.source !== "USER"}
          >
            <div>
              <span className="text-xs text-muted-foreground block mb-1">
                Reporter
              </span>
              <div className="flex items-center gap-3">
                {pin.source === "USER" && (
                  <UserAvatar user={pin.reportedBy} size={32} />
                )}

                <span className="text-sm text-foreground">
                  {pin.source === "USER" && pin.reportedBy
                    ? getFullName(pin.reportedBy)
                    : pin.source}
                </span>
              </div>
            </div>
            {pin.source === "USER" && (
              <ChevronRight className="w-4 h-4 text-muted-foreground/70" />
            )}
          </Link>
        )}
        {pin.department && (
          <Link
            href={`/teams/${pin.department.id}`}
            className="py-3 flex items-center justify-between hover:bg-muted/50 -mx-4 px-4 transition-colors"
          >
            <div>
              <span className="text-xs text-muted-foreground block mb-1">
                Team
              </span>
              <div className="flex items-center gap-3">
                <DepartmentIcon
                  department={pin.department}
                  containerSize={32}
                  size={16}
                />
                <span className="text-sm text-foreground">
                  {pin.department.name}
                </span>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-muted-foreground/70" />
          </Link>
        )}
        <button
          type="button"
          onClick={onDueDateOpen}
          className="py-3 flex items-center justify-between hover:bg-muted/50 -mx-4 px-4 transition-colors text-left w-[calc(100%+2rem)]"
        >
          <div>
            <span className="text-xs text-muted-foreground block mb-1">
              Due
            </span>
            <div className="flex items-center gap-2">
              <span className="text-sm text-foreground">
                {pin.dueDateTime
                  ? formatDateAtTime(pin.dueDateTime)
                  : "No due date set"}
              </span>
              <DueDateBadge
                dueDateTime={pin.dueDateTime}
                isCompleted={!!pin.completion}
                isCancelled={pin.status === "CANCELLED"}
                timezone={timezone}
              />
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-muted-foreground/70" />
        </button>
        <div className="py-3 last:pb-0">
          <span className="text-xs text-muted-foreground block mb-1">
            Created
          </span>
          <span className="text-sm text-foreground">
            {formatDateAtTime(pin.createdAt)}
          </span>
        </div>
      </div>
    </DetailSection>
  );
}
