import { getTenantId } from "@/lib/tenantContext";
import { log as logger } from "@/middleware/logger";
import prisma from "@pin/database";
import type { Prisma } from "@pin/database/generated/client";
import { IncidentLogAction } from "@pin/database/generated/client";

export { IncidentLogAction };

export class IncidentLogService {
  async logAction(
    data: Omit<Prisma.IncidentLogUncheckedCreateInput, "tenantId">,
  ): Promise<string | null> {
    try {
      const log = await prisma.incidentLog.create({
        data: { ...data, tenantId: getTenantId() },
      });
      return log.id;
    } catch (error) {
      logger.error({ err: error }, "IncidentLogService error");
      return null;
    }
  }
}

export const incidentLogService = new IncidentLogService();
