import type { NotificationType } from "@pin/contracts/entities";
import type { LucideIcon } from "lucide-react";
import {
  AlertCircle,
  CheckCircle,
  MapPin,
  Pencil,
  RefreshCw,
  Repeat,
  Shield,
  Users,
  UserX,
} from "lucide-react";

export interface NotificationIconConfig {
  icon: LucideIcon;
  bgColor: string;
  iconColor: string;
}

const NOTIFICATION_ICON_MAP: Record<string, NotificationIconConfig> = {
  PIN_ASSIGNED_TO_INDIVIDUAL: {
    icon: MapPin,
    bgColor: "bg-orange-500/15 dark:bg-orange-500/18",
    iconColor: "text-orange-600 dark:text-orange-300",
  },
  PIN_ASSIGNED_TO_DEPARTMENT: {
    icon: MapPin,
    bgColor: "bg-orange-500/15 dark:bg-orange-500/18",
    iconColor: "text-orange-600 dark:text-orange-300",
  },
  PIN_REASSIGNED_TO_INDIVIDUAL: {
    icon: Repeat,
    bgColor: "bg-blue-500/15 dark:bg-blue-500/18",
    iconColor: "text-blue-600 dark:text-blue-300",
  },
  PIN_REASSIGNED_TO_DEPARTMENT: {
    icon: Repeat,
    bgColor: "bg-blue-500/15 dark:bg-blue-500/18",
    iconColor: "text-blue-600 dark:text-blue-300",
  },
  PIN_REASSIGNED_FOR_FOLLOWERS: {
    icon: Repeat,
    bgColor: "bg-blue-500/15 dark:bg-blue-500/18",
    iconColor: "text-blue-600 dark:text-blue-300",
  },
  PIN_UNASSIGNED: {
    icon: UserX,
    bgColor: "bg-muted dark:bg-white/10",
    iconColor: "text-gray-600 dark:text-zinc-200",
  },
  PIN_RESOLVED: {
    icon: CheckCircle,
    bgColor: "bg-green-500/15 dark:bg-green-500/18",
    iconColor: "text-green-600 dark:text-green-300",
  },
  PIN_STATUS_CHANGED: {
    icon: Pencil,
    bgColor: "bg-yellow-500/15 dark:bg-yellow-500/18",
    iconColor: "text-yellow-700 dark:text-yellow-300",
  },
  PIN_OVERDUE: {
    icon: AlertCircle,
    bgColor: "bg-red-500/15 dark:bg-red-500/18",
    iconColor: "text-red-600 dark:text-red-300",
  },
  FOLLOWER_ADDED: {
    icon: Users,
    bgColor: "bg-blue-500/15 dark:bg-blue-500/18",
    iconColor: "text-blue-600 dark:text-blue-300",
  },
  PIN_CREATED_AT_FOLLOWED_LOCATION: {
    icon: MapPin,
    bgColor: "bg-blue-500/15 dark:bg-blue-500/18",
    iconColor: "text-blue-600 dark:text-blue-300",
  },
  RECURRING_PIN_CREATED: {
    icon: RefreshCw,
    bgColor: "bg-teal-500/15 dark:bg-teal-500/18",
    iconColor: "text-teal-700 dark:text-teal-300",
  },
  INCIDENT_CREATED: {
    icon: Shield,
    bgColor: "bg-red-500/15 dark:bg-red-500/18",
    iconColor: "text-red-600 dark:text-red-300",
  },
  INCIDENT_STATUS_CHANGED: {
    icon: Shield,
    bgColor: "bg-orange-500/15 dark:bg-orange-500/18",
    iconColor: "text-orange-600 dark:text-orange-300",
  },
  INCIDENT_CLEARED: {
    icon: Shield,
    bgColor: "bg-green-500/15 dark:bg-green-500/18",
    iconColor: "text-green-600 dark:text-green-300",
  },
};

const DEFAULT_ICON: NotificationIconConfig = {
  icon: MapPin,
  bgColor: "bg-muted dark:bg-white/10",
  iconColor: "text-gray-600 dark:text-zinc-200",
};

export function getIconConfig(type: NotificationType): NotificationIconConfig {
  return NOTIFICATION_ICON_MAP[type] || DEFAULT_ICON;
}

export function isIncidentType(type: NotificationType): boolean {
  return type.startsWith("INCIDENT_");
}
