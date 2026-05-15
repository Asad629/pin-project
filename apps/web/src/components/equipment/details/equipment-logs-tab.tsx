"use client";

import {
  EntityLogsTable,
  type EntityLogTableRow,
} from "@/components/shared/logs/entity-logs-table";
import { getFullName } from "@/lib/utils";
import type { EquipmentLog } from "@pin/contracts/entities";
import type { EquipmentLogAction } from "@pin/contracts/equipment";
import { Activity, Edit3, PlusCircle, Trash2 } from "lucide-react";

function getActionInfo(action: EquipmentLogAction) {
  switch (action) {
    case "CREATED":
      return {
        label: "Equipment created",
        icon: <PlusCircle className="w-3.5 h-3.5" />,
        color: "text-blue-600",
      };
    case "DELETED":
      return {
        label: "Equipment deleted",
        icon: <Trash2 className="w-3.5 h-3.5" />,
        color: "text-red-600",
      };
    case "CONDITION_CHANGED":
      return {
        label: "Condition changed",
        icon: <Activity className="w-3.5 h-3.5" />,
        color: "text-orange-600",
      };
    case "EDITED":
    default:
      return {
        label: "Details edited",
        icon: <Edit3 className="w-3.5 h-3.5" />,
        color: "text-blue-600",
      };
  }
}

function toLogRow(log: EquipmentLog): EntityLogTableRow {
  const actionInfo = getActionInfo(log.action);
  const changeDescription =
    log.updatedFieldName &&
    log.oldValue !== undefined &&
    log.newValue !== undefined
      ? `${log.updatedFieldName
          .replace(/([A-Z])/g, " $1")
          .replace(/^./, (s) => s.toUpperCase())
          .trim()} changed from ${log.oldValue} to ${log.newValue}`
      : null;

  return {
    id: log.id,
    actionLabel: actionInfo.label,
    actionIcon: actionInfo.icon,
    actionColor: actionInfo.color,
    details: changeDescription,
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

interface EquipmentLogsTabProps {
  logs: EquipmentLog[];
  totalCount: number;
  pageSize: number;
  currentPage: number;
  onPageChange: (page: number) => void;
  isLoading?: boolean;
  isFetching?: boolean;
  error?: string;
}

export function EquipmentLogsTab({
  logs,
  totalCount,
  pageSize,
  currentPage,
  onPageChange,
  isLoading,
  isFetching,
  error,
}: EquipmentLogsTabProps) {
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
