import type { PinStatus } from "@pin/database/generated/client";

export const DEPARTMENT = "DEPARTMENT" as const;

export const TODO = "TODO" as const;
export const IN_PROGRESS = "IN_PROGRESS" as const;
export const BLOCKED = "BLOCKED" as const;
export const CANCELLED = "CANCELLED" as const;
export const COMPLETE = "COMPLETE" as const;

export const INACTIVE_STATUSES: PinStatus[] = [CANCELLED, COMPLETE];
