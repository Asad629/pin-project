"use client";

import {
  EntityLogsTable,
  type EntityLogTableRow,
} from "@/components/shared/logs/entity-logs-table";
import { getActionInfo } from "@/lib/constants/log-actions";
import { cn, getFullName } from "@/lib/utils";
import type { PinLog } from "@pin/contracts/entities";
import { FileText, Repeat } from "lucide-react";
import { LogDetails } from "./log-details";

interface PinLogsTabProps {
  logs: PinLog[];
  totalCount: number;
  pageSize: number;
  currentPage: number;
  onPageChange: (page: number) => void;
  isLoading?: boolean;
  isFetching?: boolean;
  error?: string;
}

function UpdateScopeBadge({ scope }: { scope?: string }) {
  if (!scope) return null;

  const isThisAndFuture = scope === "this_and_future";

  return (
    <div
      className={cn(
        "inline-flex w-fit items-center gap-1 rounded px-2 py-0.5 text-xs",
        isThisAndFuture
          ? "bg-purple-500/10 text-purple-600"
          : "bg-blue-500/10 text-blue-600",
      )}
    >
      {isThisAndFuture ? (
        <Repeat className="h-3 w-3" />
      ) : (
        <FileText className="h-3 w-3" />
      )}
      <span>{isThisAndFuture ? "This and future" : "This instance"}</span>
    </div>
  );
}

function toLogRow(log: PinLog): EntityLogTableRow {
  const actionInfo = getActionInfo(log.action);
  const scopeBadge = (log.metadata as { updateScope?: string })?.updateScope;

  return {
    id: log.id,
    actionLabel: actionInfo.label,
    actionIcon: actionInfo.icon,
    actionColor: actionInfo.color,
    details: (
      <div className="space-y-2">
        <UpdateScopeBadge scope={scopeBadge} />
        <LogDetails log={log} />
      </div>
    ),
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

export function PinLogsTab({
  logs,
  totalCount,
  pageSize,
  currentPage,
  onPageChange,
  isLoading,
  isFetching,
  error,
}: PinLogsTabProps) {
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
