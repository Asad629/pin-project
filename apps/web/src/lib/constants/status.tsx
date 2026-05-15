"use client";

import { Spinner } from "@/components/ui/spinner";
import { AlertTriangle, CheckCircle2, Circle, XCircle } from "lucide-react";

export type PinStatus =
  | "TODO"
  | "IN_PROGRESS"
  | "BLOCKED"
  | "CANCELLED"
  | "COMPLETE";

export interface StatusConfig {
  label: string;
  bg: string;
  textColor: string;
  iconColor: string;
  icon: React.ReactNode;
}

export const STATUS_OPTIONS_MAP: Record<PinStatus | string, StatusConfig> = {
  TODO: {
    label: "To Do",
    bg: "bg-slate-500/15",
    textColor: "text-slate-600 dark:text-slate-400",
    iconColor: "text-slate-600 dark:text-slate-400",
    icon: <Circle className="w-3 h-3" />,
  },
  IN_PROGRESS: {
    label: "In Progress",
    bg: "bg-blue-500/15",
    textColor: "text-blue-600 dark:text-blue-400",
    iconColor: "text-blue-600 dark:text-blue-400",
    icon: <Spinner className="w-3 h-3" />,
  },
  BLOCKED: {
    label: "Blocked",
    bg: "bg-yellow-500/15",
    textColor: "text-yellow-600 dark:text-yellow-400",
    iconColor: "text-yellow-600 dark:text-yellow-400",
    icon: <AlertTriangle className="w-3 h-3" />,
  },
  CANCELLED: {
    label: "Cancelled",
    bg: "bg-red-500/15",
    textColor: "text-red-600 dark:text-red-400",
    iconColor: "text-red-600 dark:text-red-400",
    icon: <XCircle className="w-3 h-3" />,
  },
  COMPLETE: {
    label: "Complete",
    bg: "bg-green-500/15",
    textColor: "text-green-700 dark:text-green-300",
    iconColor: "text-green-700 dark:text-green-300",
    icon: <CheckCircle2 className="w-3 h-3" />,
  },
};

export function getStatusConfig(status: string): StatusConfig {
  return STATUS_OPTIONS_MAP[status] || STATUS_OPTIONS_MAP.TODO;
}
