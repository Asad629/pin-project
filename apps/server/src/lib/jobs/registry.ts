import { sendDailySummaryEmails } from "@/features/analytics/daily-summary-cron";
import { computeDailySummary } from "@/features/analytics/daily-summary-service";
import { checkEquipmentEol } from "@/features/equipment/cron/eol-reminder";
import { syncTenantLocations } from "@/features/locations/sync/locationSyncService";
import { cleanupTenantNotifications } from "@/features/notifications/notificationCleanupService";
import { checkOverduePins } from "@/features/pins/cron/overdue";
import { generateRecurringPins } from "@/features/series/cron/recurring-pins";
import type { ScheduledJobName } from "./types";

export const TENANT_JOB_HANDLERS: Record<
  ScheduledJobName,
  () => Promise<unknown>
> = {
  "location-sync": syncTenantLocations,
  "recurring-pins": generateRecurringPins,
  "overdue-check": checkOverduePins,
  "notification-cleanup": cleanupTenantNotifications,
  "daily-summary": computeDailySummary,
  "daily-summary-email": sendDailySummaryEmails,
  "eol-reminder": checkEquipmentEol,
};
