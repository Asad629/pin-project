"use client";

import { DepartmentIcon } from "@/components/shared/avatars/department-icon";
import { UserAvatar } from "@/components/shared/avatars/user-avatar";
import { DueDateBadge } from "@/components/shared/badges/due-date-badge";
import { isPinOverdue } from "@/lib/due-date-utils";
import { useAuthStore } from "@/lib/stores/auth-store";
import { cn, formatDate, getFullName, shortTimeAgo } from "@/lib/utils";
import type { Pin } from "@pin/contracts/entities";
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  FolderKanban,
  Lock,
  Repeat,
} from "lucide-react";
import Link from "next/link";

function getDueLabel(dueDateTime: string) {
  const due = new Date(dueDateTime);
  const now = new Date();
  const timeStr = due.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
  if (due.toDateString() === now.toDateString()) return `Today at ${timeStr}`;
  if (due.toDateString() === new Date(now.getTime() + 86400000).toDateString())
    return `Tomorrow at ${timeStr}`;
  return formatDate(dueDateTime);
}

interface PinCardProps {
  pin: Pin;
  showLocation?: boolean;
  showEquipment?: boolean;
  showAssignee?: boolean;
  showDepartment?: boolean;
  compact?: boolean;
  comfortable?: boolean;
  completedByName?: string;
}

export function PinCard({
  pin,
  showLocation = false,
  showEquipment = false,
  showAssignee = true,
  showDepartment = true,
  compact = false,
  comfortable = false,
  completedByName,
}: PinCardProps) {
  const tenant = useAuthStore((state) => state.tenant);
  const timezone = tenant?.timezone || "America/New_York";
  const hasRecurrence = pin.recurrence || pin.recurrenceTemplate;
  const isCompleted = !!pin.completion;
  const isOverdue = isPinOverdue(pin.dueDateTime, isCompleted, timezone);

  const assignee = showAssignee && pin.assignee ? pin.assignee : null;
  const deptOnly =
    !assignee && showDepartment && pin.department ? pin.department : null;

  const project = pin.projects?.[0] ?? null;

  const locationSubtitle =
    showLocation && pin.location ? pin.location.name : null;

  const meta: React.ReactNode[] = [];

  if (showEquipment && pin.equipment) {
    meta.push(
      <span key="equip" className="truncate">
        {pin.equipment.name}
      </span>,
    );
  }

  if (project) {
    meta.push(
      <span
        key="project"
        className="inline-flex items-center gap-1 truncate text-purple-600 dark:text-purple-400"
        title={`Part of project: ${project.title}`}
      >
        <FolderKanban className="w-3 h-3 shrink-0" />
        <span className="truncate">{project.title}</span>
      </span>,
    );
  }

  if (pin.dueDateTime && !comfortable) {
    meta.push(
      <span
        key="due"
        className={cn(
          "inline-flex items-center gap-1 shrink-0",
          isOverdue
            ? "text-red-600 dark:text-red-400"
            : isCompleted
              ? "text-green-600 dark:text-green-400"
              : "",
        )}
      >
        <Calendar className="w-3 h-3" />
        {getDueLabel(pin.dueDateTime)}
      </span>,
    );
  }

  const hasSecondLine =
    assignee || deptOnly || meta.length > 0 || (compact && completedByName);

  return (
    <Link
      href={`/pins/${pin.id}`}
      className={cn(
        "group flex items-start gap-3 rounded-lg hover:bg-muted/50 transition-colors",
        comfortable ? "px-3 py-3.5" : "px-3 py-2.5",
      )}
    >
      {pin.department && (
        <DepartmentIcon
          department={pin.department}
          containerSize={comfortable ? 36 : 28}
          size={comfortable ? 18 : 14}
          className="rounded-md shrink-0 mt-0.5"
        />
      )}

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3">
          <span
            className={cn(
              "text-sm font-medium truncate",
              isCompleted
                ? "text-muted-foreground line-through"
                : "text-foreground",
            )}
          >
            {pin.title || "Untitled"}
          </span>

          <div className="flex items-center gap-1.5 shrink-0 ml-auto">
            {comfortable && pin.dueDateTime && (
              <DueDateBadge
                dueDateTime={pin.dueDateTime}
                isCompleted={isCompleted}
                isCancelled={pin.status === "CANCELLED"}
                timezone={timezone}
                className="text-[11px] px-1.5 py-0.5"
              />
            )}
            {pin.urgent && !isCompleted && (
              <AlertTriangle className="w-3.5 h-3.5 text-red-500" />
            )}
            {pin.isPrivate && (
              <Lock className="w-3.5 h-3.5 text-muted-foreground/50" />
            )}
            {hasRecurrence && (
              <Repeat className="w-3.5 h-3.5 text-purple-500 dark:text-purple-400" />
            )}
            {isCompleted && (
              <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
            )}
            <span className="text-[11px] text-muted-foreground/50 w-8 text-right">
              {shortTimeAgo(pin.createdAt)}
            </span>
          </div>
        </div>

        {locationSubtitle && (
          <div className="text-xs text-muted-foreground truncate mt-0.5">
            {locationSubtitle}
          </div>
        )}

        {hasSecondLine && (
          <div className="flex items-center gap-2.5 mt-1 text-[11px] text-muted-foreground">
            {assignee && (
              <span className="inline-flex items-center gap-1.5 min-w-0">
                <UserAvatar user={assignee} size={16} />
                <span className="truncate">{getFullName(assignee)}</span>
              </span>
            )}
            {deptOnly && <span className="truncate">{deptOnly.name}</span>}
            {compact && completedByName && (
              <span className="text-green-600 dark:text-green-400 truncate">
                {completedByName}
              </span>
            )}
            {meta.length > 0 && (assignee || deptOnly) && (
              <span className="text-border">·</span>
            )}
            {meta.map((item, i) => (
              <span key={i} className="contents">
                {i > 0 && <span className="text-border">·</span>}
                {item}
              </span>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}
