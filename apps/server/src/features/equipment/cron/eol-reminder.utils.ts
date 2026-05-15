import type {
  EolReminderJobResult,
  TenantEolReminderResult,
} from "./eol-reminder.types";

export function buildEolReminderJobResult(
  tenantResults: TenantEolReminderResult[],
): EolReminderJobResult {
  const summary = tenantResults.reduce(
    (acc, tenant) => ({
      totalTenants: acc.totalTenants + 1,
      totalEquipmentFound: acc.totalEquipmentFound + tenant.equipmentFound,
      totalPinsCreated: acc.totalPinsCreated + tenant.pinsCreated,
      totalPinsSkipped: acc.totalPinsSkipped + tenant.pinsSkipped,
      totalErrors: acc.totalErrors + tenant.errors.length,
      totalProcessingTimeMs:
        acc.totalProcessingTimeMs + tenant.processingTimeMs,
    }),
    {
      totalTenants: 0,
      totalEquipmentFound: 0,
      totalPinsCreated: 0,
      totalPinsSkipped: 0,
      totalErrors: 0,
      totalProcessingTimeMs: 0,
    },
  );

  return {
    tenants: tenantResults,
    summary,
  };
}
