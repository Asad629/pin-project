"use client";

import { UserAvatar } from "@/components/shared/avatars/user-avatar";
import { getActionInfo } from "@/lib/constants/log-actions";
import { cn, formatDateAtTime, getFullName } from "@/lib/utils";
import type { PinLog } from "@pin/contracts/entities";
import { Cpu, FileText, Repeat } from "lucide-react";
import { LogDetails } from "./log-details";

interface LogItemProps {
  log: PinLog;
  isLast: boolean;
}

export function LogItem({ log, isLast }: LogItemProps) {
  const actionInfo = getActionInfo(log.action);
  const performerName = log.isSystemAction
    ? "System"
    : log.performedBy
      ? getFullName(log.performedBy)
      : "Unknown";

  const scopeBadge = (log.metadata as { updateScope?: string })?.updateScope;
  const isThisAndFuture = scopeBadge === "this_and_future";

  return (
    <div className="flex gap-3">
      <div className="flex flex-col items-center">
        <div className="w-7 h-7 rounded-full bg-surface border border-border flex items-center justify-center z-10">
          <span className={actionInfo.color}>{actionInfo.icon}</span>
        </div>
        {!isLast && <div className="w-0.5 flex-1 bg-border mt-1" />}
      </div>

      <div className="flex-1 bg-surface rounded-xl p-4 mb-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <span className={cn("text-sm font-medium", actionInfo.color)}>
            {actionInfo.label}
          </span>
          {scopeBadge && (
            <div
              className={cn(
                "flex items-center gap-1 px-2 py-0.5 rounded text-xs",
                isThisAndFuture
                  ? "bg-purple-500/10 text-purple-600"
                  : "bg-blue-500/10 text-blue-600",
              )}
            >
              {isThisAndFuture ? (
                <Repeat className="w-3 h-3" />
              ) : (
                <FileText className="w-3 h-3" />
              )}
              <span>
                {isThisAndFuture ? "This and future" : "This instance"}
              </span>
            </div>
          )}
        </div>

        <LogDetails log={log} />

        <div className="flex items-center gap-2 mt-3 pt-3 border-t border-border">
          {log.isSystemAction ? (
            <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center">
              <Cpu className="w-3.5 h-3.5 text-muted-foreground" />
            </div>
          ) : (
            <UserAvatar user={log.performedBy} size={24} />
          )}
          <div className="flex-1">
            <span className="text-xs font-medium text-muted-foreground">
              {performerName}
            </span>
            <span className="text-xs text-muted-foreground/70 ml-2">
              {formatDateAtTime(log.createdAt)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
