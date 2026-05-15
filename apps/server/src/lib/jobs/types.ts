export type ScheduledJobName =
  | "location-sync"
  | "recurring-pins"
  | "overdue-check"
  | "notification-cleanup"
  | "daily-summary"
  | "daily-summary-email"
  | "eol-reminder";

export interface ScheduledJobResult {
  success: boolean;
  message: string;
  details?: Record<string, unknown>;
}

export interface TenantJobData {
  jobName: ScheduledJobName;
  tenantId: string;
}
