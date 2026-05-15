import type { IncidentType } from "@pin/contracts/incidents";

export const INCIDENT_CONFIG = {
  SECURITY: {
    label: "Security",
    icon: "shield" as const,
  },
  SAFETY: {
    label: "Safety",
    icon: "alert-triangle" as const,
  },
  MEDICAL: {
    label: "Medical",
    icon: "activity" as const,
  },
} as const;

export const INCIDENT_TYPE_COLORS = {
  SECURITY:
    "bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/30",
  SAFETY:
    "bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/30",
  MEDICAL:
    "bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/30",
} as const;

export const INCIDENT_TYPES = (
  Object.keys(INCIDENT_CONFIG) as IncidentType[]
).map((key) => ({
  value: key,
  ...INCIDENT_CONFIG[key],
}));
