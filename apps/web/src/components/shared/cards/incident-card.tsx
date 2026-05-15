"use client";

import { UserAvatar } from "@/components/shared/avatars/user-avatar";
import {
  INCIDENT_CONFIG,
  INCIDENT_TYPE_COLORS,
} from "@/lib/config/incident-config";
import { getIncidentStatusConfig } from "@/lib/constants/incident-status";
import { cn, getFullName, shortTimeAgo } from "@/lib/utils";
import type { Incident } from "@pin/contracts/entities";
import { Activity, AlertTriangle, Shield } from "lucide-react";
import Link from "next/link";

interface IncidentCardProps {
  incident: Incident;
}

const badgeBase =
  "inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium";

function Badge({
  children,
  className,
  icon,
}: {
  children: React.ReactNode;
  className: string;
  icon?: React.ReactNode;
}) {
  return (
    <span className={cn(badgeBase, className)}>
      {icon}
      {children}
    </span>
  );
}

function IncidentTypeBadge({ type }: { type: string }) {
  const config = INCIDENT_CONFIG[type as keyof typeof INCIDENT_CONFIG];
  if (!config) return null;

  const iconMap = {
    shield: <Shield className="w-3 h-3" />,
    "alert-triangle": <AlertTriangle className="w-3 h-3" />,
    activity: <Activity className="w-3 h-3" />,
  } as const;

  return (
    <Badge
      className={
        INCIDENT_TYPE_COLORS[type as keyof typeof INCIDENT_TYPE_COLORS] ||
        "bg-gray-500/10 text-gray-700 dark:text-gray-300"
      }
      icon={iconMap[config.icon]}
    >
      {config.label}
    </Badge>
  );
}

function StatusBadge({ status }: { status: string }) {
  const config = getIncidentStatusConfig(status);
  return (
    <Badge className={cn(config.bg, config.textColor)}>
      {config.icon}
      {config.label}
    </Badge>
  );
}

export function IncidentCard({ incident }: IncidentCardProps) {
  return (
    <Link
      href={`/incidents/${incident.id}`}
      className="block p-4 rounded-lg bg-surface border border-border hover:border-border hover:shadow-sm transition-all"
    >
      <div className="space-y-2.5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-red-600 shrink-0" />
              <h4 className="text-sm font-medium text-foreground truncate">
                {incident.title || "Untitled"}
              </h4>
            </div>
            {incident.caseId && (
              <p className="text-xs text-muted-foreground/70 mt-0.5">
                Case #{incident.caseId}
              </p>
            )}
          </div>
          <span className="text-xs text-muted-foreground/70 shrink-0">
            {shortTimeAgo(incident.createdAt)}
          </span>
        </div>

        {incident.location && (
          <p className="text-xs text-muted-foreground truncate">
            {incident.location.name}
          </p>
        )}

        {incident.reportedBy && (
          <div className="flex items-center gap-2">
            <UserAvatar user={incident.reportedBy} size={24} />
            <span className="text-xs text-muted-foreground truncate">
              {getFullName(incident.reportedBy)}
            </span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <IncidentTypeBadge type={incident.incidentType} />
          <StatusBadge status={incident.status} />
        </div>
      </div>
    </Link>
  );
}
