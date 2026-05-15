"use client";

import { DepartmentIcon } from "@/components/shared/avatars/department-icon";
import { UserAvatar } from "@/components/shared/avatars/user-avatar";
import { STATUS_OPTIONS_MAP } from "@/lib/constants/status";
import { cn, formatDate, getFullName } from "@/lib/utils";
import type { PinLog } from "@pin/contracts/entities";
import {
  AlignLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  MapPin,
  Square,
  Type,
  Wrench,
} from "lucide-react";

interface LogDetailsProps {
  log: PinLog;
}

export function LogDetails({ log }: LogDetailsProps) {
  const { action } = log;

  if (action === "STATUS_CHANGED" || action === "INSTANCE_CANCELLED") {
    const metadata = log.metadata as {
      oldStatus?: string | null;
      newStatus?: string | null;
      reason?: string;
    } | null;
    const oldStatusKey = log.oldStatus ?? metadata?.oldStatus ?? null;
    const newStatusKey = log.newStatus ?? metadata?.newStatus ?? null;
    const oldStatus = oldStatusKey ? STATUS_OPTIONS_MAP[oldStatusKey] : null;
    const newStatus = newStatusKey ? STATUS_OPTIONS_MAP[newStatusKey] : null;

    return (
      <div className="space-y-2">
        {oldStatus && newStatus && (
          <div className="flex flex-wrap items-center gap-2">
            <div
              className={cn(
                "flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium",
                oldStatus.bg,
                oldStatus.textColor,
              )}
            >
              {oldStatus.icon}
              {oldStatus.label}
            </div>
            <ArrowRight className="w-3 h-3 text-muted-foreground/70" />
            <div
              className={cn(
                "flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium",
                newStatus.bg,
                newStatus.textColor,
              )}
            >
              {newStatus.icon}
              {newStatus.label}
            </div>
          </div>
        )}
        {action === "INSTANCE_CANCELLED" && metadata?.reason && (
          <div className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">Reason:</span>
            <span className="px-2 py-0.5 bg-muted rounded text-foreground text-xs">
              {metadata.reason}
            </span>
          </div>
        )}
      </div>
    );
  }

  if (action === "DUE_DATE_UPDATED") {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-muted text-xs">
          <Calendar className="w-3 h-3 text-muted-foreground" />
          <span className="text-muted-foreground">
            {formatDate(log.oldDueDateTime) || "Not Set"}
          </span>
        </div>
        <ArrowRight className="w-3 h-3 text-muted-foreground/70" />
        <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-amber-500/10 text-xs">
          <Calendar className="w-3 h-3 text-amber-600" />
          <span className="text-amber-700 dark:text-amber-300">
            {formatDate(log.newDueDateTime) || "Not Set"}
          </span>
        </div>
      </div>
    );
  }

  if (action === "LOCATION_UPDATED") {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-muted text-xs">
          <MapPin className="w-3 h-3 text-muted-foreground" />
          <span className="text-muted-foreground">
            {log.oldLocation?.name || "Not Set"}
          </span>
        </div>
        <ArrowRight className="w-3 h-3 text-muted-foreground/70" />
        <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-blue-500/10 text-xs">
          <MapPin className="w-3 h-3 text-blue-600" />
          <span className="text-blue-700 dark:text-blue-300">
            {log.newLocation?.name || "Not Set"}
          </span>
        </div>
      </div>
    );
  }

  if (action === "EDITED") {
    return (
      <div className="space-y-3">
        {log.oldTitle !== undefined && log.newTitle !== undefined && (
          <div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
              <Type className="w-3 h-3" />
              <span>Title</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-muted-foreground line-through">
                {log.oldTitle}
              </span>
              <ArrowRight className="w-3 h-3 text-muted-foreground/70" />
              <span className="text-xs text-foreground font-medium">
                {log.newTitle}
              </span>
            </div>
          </div>
        )}
        {log.oldDescription !== undefined &&
          log.newDescription !== undefined && (
            <div>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
                <AlignLeft className="w-3 h-3" />
                <span>Description</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-muted-foreground">
                  {log.oldDescription || "(empty)"}
                </span>
                <ArrowRight className="w-3 h-3 text-muted-foreground/70" />
                <span className="text-xs text-foreground">
                  {log.newDescription || "(empty)"}
                </span>
              </div>
            </div>
          )}
      </div>
    );
  }

  if (
    (action === "FOLLOWERS_ADDED" || action === "FOLLOWERS_REMOVED") &&
    log.followers &&
    log.followers.length > 0
  ) {
    const isRemoved = action === "FOLLOWERS_REMOVED";
    return (
      <div className="flex flex-wrap items-center gap-2">
        {log.followers.map(({ user }) => (
          <div
            key={user.id}
            className={cn(
              "flex items-center gap-2 px-2 py-1 rounded-md text-xs",
              isRemoved ? "bg-muted" : "bg-blue-500/10",
            )}
          >
            <UserAvatar user={user} size={20} />
            <span
              className={
                isRemoved
                  ? "text-muted-foreground"
                  : "text-blue-700 dark:text-blue-300"
              }
            >
              {getFullName(user)}
            </span>
          </div>
        ))}
      </div>
    );
  }

  if (action === "REASSIGNED") {
    const oldName =
      (log.oldAssignee ? getFullName(log.oldAssignee) : null) ||
      log.oldDepartment?.name ||
      "Unassigned";
    const newName =
      (log.newAssignee ? getFullName(log.newAssignee) : null) ||
      log.newDepartment?.name ||
      "Unassigned";

    return (
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-2 px-2 py-1 rounded-md bg-muted text-xs">
          {log.oldAssignee ? (
            <UserAvatar user={log.oldAssignee} size={20} />
          ) : log.oldDepartment ? (
            <DepartmentIcon
              department={log.oldDepartment}
              containerSize={20}
              size={10}
            />
          ) : null}
          <span className="text-muted-foreground">{oldName}</span>
        </div>
        <ArrowRight className="w-3 h-3 text-muted-foreground/70" />
        <div className="flex items-center gap-2 px-2 py-1 rounded-md bg-blue-500/10 text-xs">
          {log.newAssignee ? (
            <UserAvatar user={log.newAssignee} size={20} />
          ) : log.newDepartment ? (
            <DepartmentIcon
              department={log.newDepartment}
              containerSize={20}
              size={10}
            />
          ) : null}
          <span className="text-blue-700 dark:text-blue-300">{newName}</span>
        </div>
      </div>
    );
  }

  if (
    (action === "CHECKLIST_ITEM_ADDED" ||
      action === "CHECKLIST_ITEM_UPDATED" ||
      action === "CHECKLIST_ITEM_REMOVED") &&
    log.checklistItemText
  ) {
    const isCompleted = log.checklistItemDone;
    return (
      <div
        className={cn(
          "inline-flex items-center gap-2 px-2 py-1 rounded-md text-xs w-fit",
          isCompleted ? "bg-green-500/10" : "bg-muted",
        )}
      >
        {isCompleted ? (
          <CheckCircle2 className="w-3 h-3 text-green-600" />
        ) : (
          <Square className="w-3 h-3 text-muted-foreground" />
        )}
        <span
          className={cn(
            isCompleted
              ? "text-green-700 dark:text-green-300 line-through"
              : "text-foreground",
          )}
        >
          {log.checklistItemText}
        </span>
      </div>
    );
  }

  if (
    (action === "EQUIPMENT_LINKED" || action === "EQUIPMENT_REMOVED") &&
    log.newEquipment
  ) {
    const isRemoved = action === "EQUIPMENT_REMOVED";
    return (
      <div
        className={cn(
          "inline-flex items-center gap-2 px-2 py-1 rounded-md text-xs w-fit",
          isRemoved ? "bg-red-500/10" : "bg-orange-500/10",
        )}
      >
        <Wrench
          className={cn(
            "w-3 h-3",
            isRemoved ? "text-red-600" : "text-orange-600",
          )}
        />
        <span
          className={
            isRemoved
              ? "text-red-700 dark:text-red-300"
              : "text-orange-700 dark:text-orange-300"
          }
        >
          {log.newEquipment.name}
        </span>
      </div>
    );
  }

  if (
    action === "FORM_COMPLETED" &&
    (log.metadata as { formData?: unknown[] })?.formData
  ) {
    const formData = (
      log.metadata as { formData: Array<{ fieldName: string; value: string }> }
    ).formData;
    return (
      <div className="space-y-1">
        {formData.map((item, index) => (
          <div key={index} className="flex gap-2 text-xs">
            <span className="text-muted-foreground font-medium">
              {item.fieldName}:
            </span>
            <span className="text-foreground">{item.value}</span>
          </div>
        ))}
      </div>
    );
  }

  if (
    action === "FORM_EDITED" &&
    (log.metadata as { changes?: unknown[] })?.changes
  ) {
    const changes = (
      log.metadata as {
        changes: Array<{
          fieldName: string;
          oldValue?: string;
          newValue: string;
        }>;
      }
    ).changes;
    return (
      <div className="space-y-2">
        {changes.map((change, index) => {
          const isNewField = change.oldValue === "(new)";
          const isCleared = change.newValue === "(cleared)";

          return (
            <div key={index}>
              <span className="text-xs font-medium text-muted-foreground">
                {change.fieldName}
              </span>
              <div className="flex flex-wrap items-center gap-2 mt-0.5">
                {isNewField ? (
                  <>
                    <span className="text-xs text-green-600">Added:</span>
                    <span className="text-xs text-foreground">
                      {change.newValue}
                    </span>
                  </>
                ) : isCleared ? (
                  <>
                    <span className="text-xs text-muted-foreground">
                      {change.oldValue}
                    </span>
                    <ArrowRight className="w-3 h-3 text-muted-foreground/70" />
                    <span className="text-xs text-muted-foreground/70 italic">
                      cleared
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-xs text-muted-foreground">
                      {change.oldValue}
                    </span>
                    <ArrowRight className="w-3 h-3 text-muted-foreground/70" />
                    <span className="text-xs text-foreground">
                      {change.newValue}
                    </span>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  return null;
}
