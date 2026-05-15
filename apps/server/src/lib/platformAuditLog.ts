import { log } from "@/middleware/logger";
import prisma from "@pin/database";
import type { Prisma } from "@pin/database/generated/client";
import type { AuditActor } from "./auditLog";

interface PlatformAuditLogData {
  actor: AuditActor;
  action: string;
  resource: string;
  resourceId?: string;
  resourceName?: string;
  data?: Record<string, unknown>;
}

export async function createPlatformAuditLog(
  data: PlatformAuditLogData,
): Promise<void> {
  try {
    await prisma.platformAuditLog.create({
      data: {
        actorId: data.actor.id,
        actorName: data.actor.name,
        actorEmail: data.actor.email,
        action: data.action,
        resource: data.resource,
        resourceId: data.resourceId,
        resourceName: data.resourceName,
        data: (data.data as Prisma.InputJsonValue) ?? undefined,
        ipAddress: data.actor.ipAddress,
      },
    });
  } catch (err) {
    log.error({ err, auditData: data }, "Failed to write platform audit log");
  }
}
