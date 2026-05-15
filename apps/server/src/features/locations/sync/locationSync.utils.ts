import type {
  LocationSyncJobResult,
  TenantLocationSyncResult,
} from "./locationSync.types";

export function buildLocationSyncJobResult(
  tenantResults: TenantLocationSyncResult[],
): LocationSyncJobResult {
  const summary = tenantResults.reduce(
    (acc, tenant) => ({
      totalTenants: acc.totalTenants + 1,
      totalCreated: acc.totalCreated + tenant.created,
      totalUpdated: acc.totalUpdated + tenant.updated,
      totalSoftDeleted: acc.totalSoftDeleted + tenant.softDeleted,
      totalRestored: acc.totalRestored + tenant.restored,
      totalSkipped: acc.totalSkipped + tenant.skipped,
      totalErrors: acc.totalErrors + tenant.errors,
      totalProcessingTimeMs:
        acc.totalProcessingTimeMs + tenant.processingTimeMs,
    }),
    {
      totalTenants: 0,
      totalCreated: 0,
      totalUpdated: 0,
      totalSoftDeleted: 0,
      totalRestored: 0,
      totalSkipped: 0,
      totalErrors: 0,
      totalProcessingTimeMs: 0,
    },
  );

  return {
    tenants: tenantResults,
    summary,
  };
}
