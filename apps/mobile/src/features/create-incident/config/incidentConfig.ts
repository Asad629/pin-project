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

export const INCIDENT_TYPES = (
  Object.keys(INCIDENT_CONFIG) as IncidentType[]
).map((key) => ({
  value: key,
  ...INCIDENT_CONFIG[key],
}));
