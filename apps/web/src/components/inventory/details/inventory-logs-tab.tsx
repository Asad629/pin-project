"use client";

import {
  EntityLogsTable,
  type EntityLogTableRow,
} from "@/components/shared/logs/entity-logs-table";
import { getFullName } from "@/lib/utils";
import type { InventoryLog } from "@pin/contracts/entities";
import {
  Edit3,
  MinusSquare,
  PlusCircle,
  PlusSquare,
  Trash2,
} from "lucide-react";

function formatFieldName(fieldName?: string) {
  if (!fieldName) return "Details";

  return fieldName
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (s) => s.toUpperCase())
    .trim();
}

function parseQuantityValue(value?: string) {
  const parsed = Number(value);
  return Number.isNaN(parsed) ? 0 : parsed;
}

function getActionInfo(log: InventoryLog) {
  if (log.action === "CREATED") {
    return {
      label: "Inventory created",
      icon: <PlusCircle className="w-3.5 h-3.5" />,
      color: "text-blue-600",
    };
  }

  if (log.action === "DELETED") {
    return {
      label: "Inventory deleted",
      icon: <Trash2 className="w-3.5 h-3.5" />,
      color: "text-red-600",
    };
  }

  if (
    ["minThreshold", "maxQuantityOnHand", "quantityOnHand"].includes(
      log.updatedFieldName || "",
    )
  ) {
    const oldValue = parseQuantityValue(log.oldValue);
    const newValue = parseQuantityValue(log.newValue);
    const increased = newValue > oldValue;

    return {
      label: `${formatFieldName(log.updatedFieldName)} changed`,
      icon: increased ? (
        <PlusSquare className="w-3.5 h-3.5" />
      ) : (
        <MinusSquare className="w-3.5 h-3.5" />
      ),
      color: increased ? "text-green-600" : "text-red-600",
    };
  }

  return {
    label: `${formatFieldName(log.updatedFieldName)} changed`,
    icon: <Edit3 className="w-3.5 h-3.5" />,
    color: "text-blue-600",
  };
}

function getChangeDescription(log: InventoryLog) {
  if (
    !log.updatedFieldName ||
    log.oldValue === undefined ||
    log.newValue === undefined
  ) {
    return null;
  }

  return `${formatFieldName(log.updatedFieldName)} changed from ${log.oldValue} to ${log.newValue}`;
}

function toLogRow(log: InventoryLog): EntityLogTableRow {
  const actionInfo = getActionInfo(log);
  const changeDescription = getChangeDescription(log);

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

interface InventoryLogsTabProps {
  logs: InventoryLog[];
  totalCount: number;
  pageSize: number;
  currentPage: number;
  onPageChange: (page: number) => void;
  isLoading?: boolean;
  isFetching?: boolean;
  error?: string;
}

export function InventoryLogsTab({
  logs,
  totalCount,
  pageSize,
  currentPage,
  onPageChange,
  isLoading,
  isFetching,
  error,
}: InventoryLogsTabProps) {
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
