export interface TenantLocationSyncResult {
  tenantId: string;
  tenantName: string;
  created: number;
  updated: number;
  softDeleted: number;
  restored: number;
  skipped: number;
  errors: number;
  safetyBlocked?: {
    reason: string;
    wouldDelete: number;
    existingCount: number;
    threshold: number;
  };
  processingTimeMs: number;
}

export interface LocationSyncJobSummary {
  totalTenants: number;
  totalCreated: number;
  totalUpdated: number;
  totalSoftDeleted: number;
  totalRestored: number;
  totalSkipped: number;
  totalErrors: number;
  totalProcessingTimeMs: number;
}

export interface LocationSyncJobResult {
  tenants: TenantLocationSyncResult[];
  summary: LocationSyncJobSummary;
}
