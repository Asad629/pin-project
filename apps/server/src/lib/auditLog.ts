import { getTenantId } from "@/lib/tenantContext";
import { log } from "@/middleware/logger";
import prisma from "@pin/database";
import type { Prisma } from "@pin/database/generated/client";

export interface AuditActor {
  id: string;
  name: string;
  email: string;
  ipAddress?: string;
  userAgent?: string;
}

interface AuditLogData {
  actor: AuditActor;
  action: string;
  resource: string;
  resourceId?: string;
  resourceName?: string;
  data?: Record<string, unknown>;
}

export async function createAuditLog(data: AuditLogData): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        tenantId: getTenantId(),
        actorId: data.actor.id,
        actorName: data.actor.name,
        actorEmail: data.actor.email,
        action: data.action,
        resource: data.resource,
        resourceId: data.resourceId,
        resourceName: data.resourceName,
        data: (data.data as Prisma.InputJsonValue) ?? undefined,
        ipAddress: data.actor.ipAddress,
        userAgent: data.actor.userAgent,
      },
    });
  } catch (err) {
    log.error({ err, auditData: data }, "Failed to write audit log");
  }
}
