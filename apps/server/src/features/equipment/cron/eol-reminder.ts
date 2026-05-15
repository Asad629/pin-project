import { getTenant } from "@/lib/tenantContext";
import type { TenantEolReminderResult } from "./eol-reminder.types";

// EOL reminder is currently disabled. The previous implementation assumed a
// single department per equipment via `equipment.departmentId`. With equipment
// now linked to multiple departments, the "which team gets the reminder pin?"
// question is unresolved, so the cron is parked as a no-op while we decide on
// the new fan-out shape. Re-enable by restoring the previous git history of
// this file and updating the dept reference to iterate `equipment.departments`.
export const checkEquipmentEol = async (): Promise<TenantEolReminderResult> => {
  const tenant = getTenant();
  return {
    tenantId: tenant.id,
    tenantName: tenant.name,
    equipmentFound: 0,
    pinsCreated: 0,
    pinsSkipped: 0,
    pins: [],
    errors: [],
    processingTimeMs: 0,
  };
};
