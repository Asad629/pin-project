import type { IncidentStatus } from "@pin/database/generated/client";

export const STATUS_ORDER: IncidentStatus[] = [
  "OPEN",
  "DISPATCHED",
  "ON_SCENE",
  "CLEARED",
];

export const STATUS_TIMESTAMP_MAP: Record<string, string> = {
  DISPATCHED: "dispatched",
  ON_SCENE: "onScene",
  CLEARED: "cleared",
};
