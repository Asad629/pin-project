"use client";

import {
  INCIDENT_STATUS_CONFIG,
  type IncidentStatusConfig,
} from "@/lib/constants/incident-status";
import { getActionInfo, type ActionInfo } from "@/lib/constants/log-actions";
import { STATUS_OPTIONS_MAP, type StatusConfig } from "@/lib/constants/status";
import { cn } from "@/lib/utils";
import type { MessageWithCustomData } from "@/types/stream-chat";
import type { IncidentStatus } from "@pin/contracts/incidents";
import {
  ArrowRight,
  ArrowRightLeft,
  CheckSquare,
  Clock,
  FileText,
  Repeat,
  Square,
} from "lucide-react";
import type { EventComponentProps } from "stream-chat-react";
import { EventComponent } from "stream-chat-react";

function getStatusConfig(
  status: string,
): (IncidentStatusConfig | StatusConfig) & { label: string } {
  const incidentConfig = INCIDENT_STATUS_CONFIG[status as IncidentStatus];
  if (incidentConfig) return incidentConfig;

  const pinConfig = STATUS_OPTIONS_MAP[status];
  if (pinConfig) return pinConfig;

  return {
    label: status.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
    bg: "bg-muted",
    textColor: "text-muted-foreground",
    iconColor: "text-muted-foreground/70",
    icon: null,
  } as IncidentStatusConfig;
}

function formatShortDate(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}

function LogMessageDetails({ message }: { message: MessageWithCustomData }) {
  const {
    logAction,
    oldStatus,
    newStatus,
    oldTitle,
    newTitle,
    oldDescription,
    newDescription,
    oldDueDateTime,
    newDueDateTime,
    checklistItemText,
    checklistItemDone,
    followerNames,
    equipmentName,
    oldLocationName,
    newLocationName,
    oldAssigneeName,
    newAssigneeName,
    oldDepartmentName,
    newDepartmentName,
    reportNumber,
    noteContent,
    timeSpentMinutes,
    metadata,
  } = message;

  if (logAction === "STATUS_CHANGED" && oldStatus && newStatus) {
    const oldConfig = getStatusConfig(oldStatus);
    const newConfig = getStatusConfig(newStatus);
    return (
      <div className="flex items-center gap-1.5 flex-wrap">
        <span
          className={cn(
            "inline-flex items-center gap-1 text-[11px] font-medium [&_svg]:w-2.5 [&_svg]:h-2.5",
            oldConfig.textColor,
          )}
        >
          {oldConfig.icon}
          {oldConfig.label}
        </span>
        <ArrowRight className="w-2.5 h-2.5 text-muted-foreground/70 shrink-0" />
        <span
          className={cn(
            "inline-flex items-center gap-1 text-[11px] font-medium [&_svg]:w-2.5 [&_svg]:h-2.5",
            newConfig.textColor,
          )}
        >
          {newConfig.icon}
          {newConfig.label}
        </span>
      </div>
    );
  }

  if (logAction === "EDITED") {
    const titleChanged = oldTitle && newTitle && oldTitle !== newTitle;
    const descChanged =
      oldDescription !== undefined || newDescription !== undefined;
    if (!titleChanged && !descChanged) return null;
    return (
      <div className="space-y-1">
        {titleChanged && (
          <div className="flex items-center gap-1">
            <span className="text-[11px] text-muted-foreground/70 line-through wrap-break-word">
              {oldTitle}
            </span>
            <ArrowRightLeft className="w-2.5 h-2.5 text-muted-foreground/70 shrink-0" />
            <span className="text-[11px] font-semibold text-foreground wrap-break-word">
              {newTitle}
            </span>
          </div>
        )}
        {descChanged && (
          <div className="space-y-0.5">
            {oldDescription && (
              <p className="text-[11px] text-muted-foreground/70 line-through wrap-break-word">
                {oldDescription}
              </p>
            )}
            {newDescription && (
              <p className="text-[11px] text-muted-foreground wrap-break-word">
                {newDescription}
              </p>
            )}
          </div>
        )}
      </div>
    );
  }

  if (logAction === "DUE_DATE_UPDATED") {
    const oldDate = oldDueDateTime
      ? formatShortDate(oldDueDateTime)
      : "Not Set";
    const newDate = newDueDateTime
      ? formatShortDate(newDueDateTime)
      : "Not Set";
    return (
      <p className="text-[11px] text-muted-foreground wrap-break-word">
        <span className="text-muted-foreground/70 line-through">{oldDate}</span>
        <span className="text-muted-foreground/70"> → </span>
        <span className="text-foreground font-semibold">{newDate}</span>
      </p>
    );
  }

  if (
    logAction === "CHECKLIST_ITEM_ADDED" ||
    logAction === "CHECKLIST_ITEM_UPDATED" ||
    logAction === "CHECKLIST_ITEM_REMOVED"
  ) {
    if (!checklistItemText) return null;
    return (
      <div className="flex items-center gap-1">
        {logAction === "CHECKLIST_ITEM_UPDATED" &&
          checklistItemDone !== undefined &&
          (checklistItemDone ? (
            <CheckSquare className="w-2.5 h-2.5 text-green-600" />
          ) : (
            <Square className="w-2.5 h-2.5 text-muted-foreground/70" />
          ))}
        <span className="text-[11px] text-muted-foreground">
          {checklistItemText}
        </span>
      </div>
    );
  }

  if (
    (logAction === "FOLLOWERS_ADDED" ||
      logAction === "FOLLOWERS_REMOVED" ||
      logAction === "STARTED_FOLLOWING" ||
      logAction === "STOPPED_FOLLOWING") &&
    followerNames &&
    followerNames.length > 0
  ) {
    const isRemoved =
      logAction === "FOLLOWERS_REMOVED" || logAction === "STOPPED_FOLLOWING";
    return (
      <p
        className={cn(
          "text-[11px] text-muted-foreground wrap-break-word",
          isRemoved && "line-through text-muted-foreground/70",
        )}
      >
        {followerNames.join(", ")}
      </p>
    );
  }

  if (logAction === "LOCATION_UPDATED") {
    return (
      <p className="text-[11px] text-muted-foreground wrap-break-word">
        <span className="text-muted-foreground/70 line-through">
          {oldLocationName || "Not Set"}
        </span>
        <span className="text-muted-foreground/70"> → </span>
        <span className="text-foreground font-semibold">
          {newLocationName || "Not Set"}
        </span>
      </p>
    );
  }

  if (
    (logAction === "EQUIPMENT_LINKED" || logAction === "EQUIPMENT_REMOVED") &&
    equipmentName
  ) {
    const isRemoved = logAction === "EQUIPMENT_REMOVED";
    return (
      <p
        className={cn(
          "text-[11px] text-muted-foreground wrap-break-word",
          isRemoved && "line-through text-muted-foreground/70",
        )}
      >
        {equipmentName}
      </p>
    );
  }

  if (
    logAction === "REASSIGNED" ||
    logAction === "ASSIGNED" ||
    logAction === "UNASSIGNED"
  ) {
    const oldName = oldAssigneeName || oldDepartmentName || "Unassigned";
    const newName = newAssigneeName || newDepartmentName || "Unassigned";

    return (
      <p className="text-[11px] text-muted-foreground wrap-break-word">
        <span className="text-muted-foreground/70 line-through">{oldName}</span>
        <span className="text-muted-foreground/70"> → </span>
        <span className="text-foreground font-semibold">{newName}</span>
      </p>
    );
  }

  if (logAction === "INSTANCE_CANCELLED") {
    const reason = (metadata as Record<string, unknown>)?.reason as
      | string
      | undefined;
    if (!reason) return null;
    return <p className="text-[11px] text-muted-foreground">{reason}</p>;
  }

  if (logAction === "COMPLETION_DETAILS" || logAction === "CLOSED") {
    const hasDetails =
      noteContent ||
      (timeSpentMinutes !== undefined && timeSpentMinutes !== null);
    if (hasDetails) {
      const formatTime = (mins: number) => {
        if (mins < 60) return `${mins}m`;
        const h = Math.floor(mins / 60);
        const m = mins % 60;
        return m > 0 ? `${h}h ${m}m` : `${h}h`;
      };
      return (
        <div className="space-y-0.5">
          {noteContent && (
            <p className="text-[11px] text-muted-foreground line-clamp-3">
              {noteContent}
            </p>
          )}
          {timeSpentMinutes !== undefined && timeSpentMinutes !== null && (
            <div className="flex items-center gap-1">
              <Clock className="w-2.5 h-2.5 text-green-600" />
              <span className="text-[11px] font-medium text-green-700">
                {formatTime(timeSpentMinutes)}
              </span>
            </div>
          )}
        </div>
      );
    }
  }

  if (
    (logAction === "REPORT_CREATED" ||
      logAction === "REPORT_UPDATED" ||
      logAction === "REPORT_DELETED") &&
    reportNumber
  ) {
    return (
      <p className="text-[11px] text-muted-foreground">
        Report #{reportNumber}
      </p>
    );
  }

  if (message.text) {
    return (
      <p className="text-[11px] text-muted-foreground wrap-break-word">
        {message.text as string}
      </p>
    );
  }

  return null;
}

function ActivityLogMessage({ message }: { message: MessageWithCustomData }) {
  const action = (message.logAction || "CREATED") as string;
  const actionInfo: ActionInfo = getActionInfo(action);

  let timestamp = "";
  if (message.created_at) {
    try {
      const d = new Date(message.created_at as string);
      if (!isNaN(d.getTime())) {
        timestamp = d.toLocaleTimeString([], {
          hour: "numeric",
          minute: "2-digit",
        });
      }
    } catch {
      // ignore invalid date
    }
  }

  const performerName = message.isSystemAction
    ? "System"
    : (message.performerName as string) || "Unknown";

  const scopeBadge = (message.metadata as { updateScope?: string })
    ?.updateScope;
  const isThisAndFuture = scopeBadge === "this_and_future";

  return (
    <div className="py-2 px-5 my-2 flex items-center gap-3">
      <div className="flex-1 h-px bg-border" />
      <div className="flex items-center gap-2 shrink-0">
        <div className="space-y-0.5">
          <span className="text-[10px] text-muted-foreground/70">
            {performerName} · {timestamp}
          </span>
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className={cn("text-xs font-semibold", actionInfo.color)}>
              {actionInfo.label}
            </span>
            {scopeBadge && (
              <span
                className={cn(
                  "inline-flex items-center gap-0.5 px-1.5 py-px rounded text-[9px] font-medium",
                  isThisAndFuture
                    ? "bg-purple-50 text-purple-600"
                    : "bg-blue-50 text-blue-600",
                )}
              >
                {isThisAndFuture ? (
                  <Repeat className="w-2 h-2" />
                ) : (
                  <FileText className="w-2 h-2" />
                )}
                {isThisAndFuture ? "This & future" : "This only"}
              </span>
            )}
          </div>
          <LogMessageDetails message={message} />
        </div>
      </div>
      <div className="flex-1 h-px bg-border" />
    </div>
  );
}

export function ActivityLogSystemMessage(props: EventComponentProps) {
  const message = props.message as unknown as MessageWithCustomData;

  if (message?.isActivityLog) {
    return <ActivityLogMessage message={message} />;
  }

  return <EventComponent {...props} />;
}
