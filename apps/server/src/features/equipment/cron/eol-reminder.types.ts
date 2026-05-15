export interface EolPinDetail {
  pinId: string;
  pinTitle: string;
  equipmentId: string;
  equipmentName: string;
  endOfLifeDate: Date;
}

export interface EolError {
  equipmentId: string;
  error: string;
}

export interface TenantEolReminderResult {
  tenantId: string;
  tenantName: string;
  equipmentFound: number;
  pinsCreated: number;
  pinsSkipped: number;
  pins: EolPinDetail[];
  errors: EolError[];
  processingTimeMs: number;
}

export interface EolReminderJobSummary {
  totalTenants: number;
  totalEquipmentFound: number;
  totalPinsCreated: number;
  totalPinsSkipped: number;
  totalErrors: number;
  totalProcessingTimeMs: number;
}

export interface EolReminderJobResult {
  tenants: TenantEolReminderResult[];
  summary: EolReminderJobSummary;
}
