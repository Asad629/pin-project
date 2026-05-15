import type { IncidentStatus } from "@pin/contracts/incidents";
import type { ColorPalette } from "shared/colors";

export const getIncidentStatusConfig = (
  colors: ColorPalette,
): Record<
  IncidentStatus,
  { label: string; color: string; textColor: string; icon: string }
> => ({
  OPEN: {
    label: "Open",
    color: colors.iconBg.red,
    textColor: colors.red.medium,
    icon: "alert-circle",
  },
  DISPATCHED: {
    label: "Dispatched",
    color: colors.iconBg.orange,
    textColor: colors.orange.medium,
    icon: "radio",
  },
  ON_SCENE: {
    label: "On Scene",
    color: colors.iconBg.purple,
    textColor: colors.purple.medium,
    icon: "map-pin",
  },
  CLEARED: {
    label: "Cleared",
    color: colors.iconBg.green,
    textColor: colors.green.medium,
    icon: "check-circle",
  },
  CLOSED: {
    label: "Closed",
    color: colors.iconBg.gray,
    textColor: colors.ui.textSecondary,
    icon: "lock",
  },
});

export const STATUS_ORDER: IncidentStatus[] = [
  "OPEN",
  "DISPATCHED",
  "ON_SCENE",
  "CLEARED",
];
