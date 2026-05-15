"use client";

import {
  EntityLogsTable,
  type EntityLogTableRow,
} from "@/components/shared/logs/entity-logs-table";
import { cn, getFullName } from "@/lib/utils";
import type { ProjectLog } from "@pin/contracts/entities";
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  Folder,
  MapPin,
  RotateCcw,
  Tag,
  UserMinus,
  UserPlus,
} from "lucide-react";

function getActionInfo(log: ProjectLog) {
  switch (log.action) {
    case "CREATED":
      return {
        label: "Project created",
        details: log.newValue || "Created this project",
        icon: Folder,
        color: "text-violet-600",
      };
    case "EDITED":
      return {
        label: "Project updated",
        details:
          log.updatedFieldName && (log.oldValue || log.newValue)
            ? `${log.updatedFieldName} changed${log.oldValue ? ` from ${log.oldValue}` : ""}${log.newValue ? ` to ${log.newValue}` : ""}`
            : "Updated this project",
        icon: Edit3,
        color: "text-slate-500",
      };
    case "ADDED_USER":
      return {
        label: "Access updated",
        details: `Added access for ${log.newValue ?? "a member"}`,
        icon: UserPlus,
        color: "text-violet-600",
      };
    case "REMOVED_USER":
      return {
        label: "Access updated",
        details: `Removed access for ${log.oldValue ?? log.newValue ?? "a member"}`,
        icon: UserMinus,
        color: "text-orange-600",
      };
    case "ADDED_PIN":
      return {
        label: "Pin added",
        details: `Added pin ${log.newValue ?? ""}`.trim(),
        icon: MapPin,
        color: "text-amber-600",
      };
    case "REMOVED_PIN":
      return {
        label: "Pin removed",
        details: `Removed pin ${log.oldValue ?? log.newValue ?? ""}`.trim(),
        icon: MapPin,
        color: "text-orange-600",
      };
    case "ADDED_CATEGORY":
      return {
        label: "Category added",
        details: `Added category ${log.newValue ?? ""}`.trim(),
        icon: Tag,
        color: "text-blue-600",
      };
    case "UPDATED_CATEGORY":
      return {
        label: "Category updated",
        details:
          log.oldValue && log.newValue
            ? `Renamed category ${log.oldValue} to ${log.newValue}`
            : `Updated category ${log.newValue ?? ""}`.trim(),
        icon: Edit3,
        color: "text-blue-600",
      };
    case "REMOVED_CATEGORY":
      return {
        label: "Category removed",
        details:
          `Removed category ${log.oldValue ?? log.newValue ?? ""}`.trim(),
        icon: Tag,
        color: "text-orange-600",
      };
    case "COMPLETE":
      return {
        label: "Project completed",
        details: "Marked this project as completed",
        icon: CheckCircle2,
        color: "text-green-600",
      };
    case "REOPEN":
      return {
        label: "Project reopened",
        details: "Reopened this project",
        icon: RotateCcw,
        color: "text-amber-600",
      };
    case "DELETED":
      return {
        label: "Project deleted",
        details: "Deleted this project",
        icon: AlertCircle,
        color: "text-red-600",
      };
    default:
      return {
        label: "Project activity",
        details: String(log.action).toLowerCase().replaceAll("_", " "),
        icon: AlertCircle,
        color: "text-slate-500",
      };
  }
}

function toLogRow(log: ProjectLog): EntityLogTableRow {
  const actionInfo = getActionInfo(log);
  const ActionIcon = actionInfo.icon;

  return {
    id: log.id,
    actionLabel: actionInfo.label,
    actionIcon: <ActionIcon className={cn("h-4 w-4", actionInfo.color)} />,
    actionColor: actionInfo.color,
    details: actionInfo.details,
    actor: log.performedBy,
    actorName: log.performedBy ? getFullName(log.performedBy) : "System",
    isSystemAction: !log.performedBy || log.isSystemAction,
    createdAt: log.createdAt,
  };
}

interface ProjectLogsTabProps {
  logs?: ProjectLog[];
  isLoading?: boolean;
  isFetching?: boolean;
  error?: string;
  totalCount: number;
  pageSize: number;
  currentPage: number;
  onPageChange: (page: number) => void;
}

export function ProjectLogsTab({
  logs = [],
  isLoading = false,
  isFetching,
  error,
  totalCount,
  pageSize,
  currentPage,
  onPageChange,
}: ProjectLogsTabProps) {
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
