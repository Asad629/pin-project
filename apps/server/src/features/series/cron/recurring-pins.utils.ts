import type {
  RecurringPinJobResult,
  TenantRecurringPinResult,
} from "./recurring-pins.types";

export function buildRecurringPinJobResult(
  tenantResults: TenantRecurringPinResult[],
): RecurringPinJobResult {
  const summary = tenantResults.reduce(
    (acc, tenant) => ({
      totalTenants: acc.totalTenants + 1,
      totalRecurrencesProcessed:
        acc.totalRecurrencesProcessed + tenant.recurrencesFound,
      totalPinsCreated: acc.totalPinsCreated + tenant.pinsCreated.length,
      totalErrors: acc.totalErrors + tenant.errors.length,
      totalDeactivated:
        acc.totalDeactivated +
        tenant.pinsCreated.filter((p) => p.deactivated).length,
      totalNotificationsQueued:
        acc.totalNotificationsQueued + tenant.notificationsQueued,
      totalProcessingTimeMs:
        acc.totalProcessingTimeMs + tenant.processingTimeMs,
    }),
    {
      totalTenants: 0,
      totalRecurrencesProcessed: 0,
      totalPinsCreated: 0,
      totalErrors: 0,
      totalDeactivated: 0,
      totalNotificationsQueued: 0,
      totalProcessingTimeMs: 0,
    },
  );

  return {
    tenants: tenantResults,
    summary,
  };
}
