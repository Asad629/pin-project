import type { OverdueJobResult, TenantOverdueResult } from "./overdue.types";

export function buildOverdueJobResult(
  tenantResults: TenantOverdueResult[],
): OverdueJobResult {
  const summary = tenantResults.reduce(
    (acc, tenant) => ({
      totalTenants: acc.totalTenants + 1,
      totalPinsFound: acc.totalPinsFound + tenant.pinsFound,
      totalUsersNotified: acc.totalUsersNotified + tenant.usersNotified,
      totalPinsNotified: acc.totalPinsNotified + tenant.pinsNotified.length,
      totalErrors: acc.totalErrors + tenant.errors.length,
      totalProcessingTimeMs:
        acc.totalProcessingTimeMs + tenant.processingTimeMs,
    }),
    {
      totalTenants: 0,
      totalPinsFound: 0,
      totalUsersNotified: 0,
      totalPinsNotified: 0,
      totalErrors: 0,
      totalProcessingTimeMs: 0,
    },
  );

  return {
    tenants: tenantResults,
    summary,
  };
}
