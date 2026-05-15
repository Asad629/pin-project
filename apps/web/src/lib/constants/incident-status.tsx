"use client";

import type { IncidentStatus } from "@pin/contracts/incidents";
import { CheckCircle2, Circle, Lock, MapPin, Radio } from "lucide-react";

export interface IncidentStatusConfig {
  label: string;
  bg: string;
  textColor: string;
  iconColor: string;
  icon: React.ReactNode;
}

export const INCIDENT_STATUS_CONFIG: Record<
  IncidentStatus,
  IncidentStatusConfig
> = {
  OPEN: {
    label: "Open",
    bg: "bg-red-500/15",
    textColor: "text-red-600 dark:text-red-400",
    iconColor: "text-red-500 dark:text-red-400",
    icon: <Circle className="w-3 h-3" />,
  },
  DISPATCHED: {
    label: "Dispatched",
    bg: "bg-orange-500/15",
    textColor: "text-orange-600 dark:text-orange-400",
    iconColor: "text-orange-500 dark:text-orange-400",
    icon: <Radio className="w-3 h-3" />,
  },
  ON_SCENE: {
    label: "On Scene",
    bg: "bg-purple-500/15",
    textColor: "text-purple-600 dark:text-purple-400",
    iconColor: "text-purple-500 dark:text-purple-400",
    icon: <MapPin className="w-3 h-3" />,
  },
  CLEARED: {
    label: "Cleared",
    bg: "bg-green-500/15",
    textColor: "text-green-600 dark:text-green-400",
    iconColor: "text-green-500 dark:text-green-400",
    icon: <CheckCircle2 className="w-3 h-3" />,
  },
  CLOSED: {
    label: "Closed",
    bg: "bg-muted",
    textColor: "text-muted-foreground",
    iconColor: "text-muted-foreground",
    icon: <Lock className="w-3 h-3" />,
  },
};

export const INCIDENT_STATUS_ORDER: IncidentStatus[] = [
  "OPEN",
  "DISPATCHED",
  "ON_SCENE",
  "CLEARED",
  "CLOSED",
];

export function getIncidentStatusConfig(status: string): IncidentStatusConfig {
  return (
    INCIDENT_STATUS_CONFIG[status as IncidentStatus] ||
    INCIDENT_STATUS_CONFIG.OPEN
  );
}
