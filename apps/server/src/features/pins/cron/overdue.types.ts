export interface OverduePinDetail {
  pinId: string;
  pinTitle: string;
  dueDateTime: Date | null;
  assigneeId: string | null;
  departmentId: string | null;
  notificationSent: boolean;
}

export interface OverdueError {
  pinId: string;
  error: string;
}

export interface TenantOverdueResult {
  tenantId: string;
  tenantName: string;
  pinsFound: number;
  usersNotified: number;
  pinsNotified: OverduePinDetail[];
  errors: OverdueError[];
  processingTimeMs: number;
}

export interface OverdueJobSummary {
  totalTenants: number;
  totalPinsFound: number;
  totalUsersNotified: number;
  totalPinsNotified: number;
  totalErrors: number;
  totalProcessingTimeMs: number;
}

export interface OverdueJobResult {
  tenants: TenantOverdueResult[];
  summary: OverdueJobSummary;
}
