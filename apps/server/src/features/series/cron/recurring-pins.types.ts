import type { RecurrenceFrequency } from "@pin/database/generated/client";

export interface CreatedPinDetail {
  pinId: string;
  pinTitle: string;
  recurrenceId: string;
  frequency: RecurrenceFrequency;
  assigneeId: string | null;
  departmentId: string | null;
  dueDateTime: Date | null;
  nextOccurrence: Date;
  deactivated: boolean;
}

export interface RecurrenceError {
  recurrenceId: string;
  error: string;
}

export interface TenantRecurringPinResult {
  tenantId: string;
  tenantName: string;
  recurrencesFound: number;
  pinsCreated: CreatedPinDetail[];
  errors: RecurrenceError[];
  notificationsQueued: number;
  processingTimeMs: number;
}

export interface RecurringPinJobSummary {
  totalTenants: number;
  totalRecurrencesProcessed: number;
  totalPinsCreated: number;
  totalErrors: number;
  totalDeactivated: number;
  totalNotificationsQueued: number;
  totalProcessingTimeMs: number;
}

export interface RecurringPinJobResult {
  tenants: TenantRecurringPinResult[];
  summary: RecurringPinJobSummary;
}
