"use client";

import {
  EntityLogsTable,
  type EntityLogTableRow,
} from "@/components/shared/logs/entity-logs-table";
import { INCIDENT_STATUS_CONFIG } from "@/lib/constants/incident-status";
import { getActionInfo } from "@/lib/constants/log-actions";
import { cn, getFullName } from "@/lib/utils";
import type { IncidentLog } from "@pin/contracts/entities";
import { ArrowRightLeft } from "lucide-react";

interface IncidentLogsTabProps {
  logs: IncidentLog[];
  totalCount: number;
  pageSize: number;
  currentPage: number;
  onPageChange: (page: number) => void;
  isLoading?: boolean;
  isFetching?: boolean;
  error?: string;
}

function IncidentLogDetails({ log }: { log: IncidentLog }) {
  if (log.action === "STATUS_CHANGED" && log.oldStatus && log.newStatus) {
    const oldConfig = INCIDENT_STATUS_CONFIG[log.oldStatus];
    const newConfig = INCIDENT_STATUS_CONFIG[log.newStatus];
    return (
      <div className="flex items-center gap-2 text-sm">
        <span className={cn("font-medium", oldConfig?.textColor)}>
          {oldConfig?.label || log.oldStatus}
        </span>
        <ArrowRightLeft className="w-3 h-3 text-muted-foreground/70" />
        <span className={cn("font-medium", newConfig?.textColor)}>
          {newConfig?.label || log.newStatus}
        </span>
      </div>
    );
  }

  if (log.action === "EDITED") {
    return (
      <div className="text-sm space-y-1">
        {log.oldTitle && log.newTitle && log.oldTitle !== log.newTitle && (
          <p>
            <span className="text-muted-foreground">Title:</span>{" "}
            <span className="line-through text-muted-foreground/70">
              {log.oldTitle}
            </span>{" "}
            <span className="text-foreground">{log.newTitle}</span>
          </p>
        )}
        {log.oldDescription !== undefined &&
          log.newDescription !== undefined &&
          log.oldDescription !== log.newDescription && (
            <p className="text-muted-foreground">Description updated</p>
          )}
      </div>
    );
  }

  if (
    (log.action === "FOLLOWERS_ADDED" || log.action === "FOLLOWERS_REMOVED") &&
    log.followers &&
    log.followers.length > 0
  ) {
    return (
      <div className="flex flex-wrap gap-1 mt-1">
        {log.followers.map((f) => (
          <span
            key={f.id}
            className="text-xs px-2 py-0.5 bg-muted rounded-full text-foreground"
          >
            {f.user ? getFullName(f.user) : "Unknown"}
          </span>
        ))}
      </div>
    );
  }

  if (log.action === "LOCATION_UPDATED" && log.newLocation) {
    return (
      <p className="text-sm text-muted-foreground">
        Moved to {log.newLocation.name}
      </p>
    );
  }

  if (log.action === "CLOSED" && log.metadata) {
    const meta = log.metadata as { noteContent?: string };
    if (meta.noteContent) {
      return (
        <p className="text-sm text-muted-foreground italic">
          &ldquo;{meta.noteContent}&rdquo;
        </p>
      );
    }
  }

  return null;
}

function toLogRow(log: IncidentLog): EntityLogTableRow {
  const actionInfo = getActionInfo(log.action);

  return {
    id: log.id,
    actionLabel: actionInfo.label,
    actionIcon: actionInfo.icon,
    actionColor: actionInfo.color,
    details: <IncidentLogDetails log={log} />,
    actor: log.performedBy,
    actorName: log.isSystemAction
      ? "System"
      : log.performedBy
        ? getFullName(log.performedBy)
        : "Unknown",
    isSystemAction: log.isSystemAction,
    createdAt: log.createdAt,
  };
}

export function IncidentLogsTab({
  logs,
  totalCount,
  pageSize,
  currentPage,
  onPageChange,
  isLoading,
  isFetching,
  error,
}: IncidentLogsTabProps) {
  return (
    <EntityLogsTable
      rows={logs.map(toLogRow)}
      totalCount={totalCount}
      pageSize={pageSize}
      currentPage={currentPage}
      onPageChange={onPageChange}
      isLoading={isLoading}
      isFetching={isFetching}
      error={error}
    />
  );
}
