import { log } from "@/middleware/logger";

export async function createEquipmentLog(
  tx: any,
  data: {
    action: string;
    equipmentId: string;
    tenantId: string;
    performedById?: string;
    updatedFieldName?: string;
    oldValue?: string;
    newValue?: string;
    isSystemAction?: boolean;
  },
) {
  try {
    return await tx.equipmentLog.create({ data });
  } catch (e) {
    log.error({ err: e }, "Error tracking equipment log");
  }
}
