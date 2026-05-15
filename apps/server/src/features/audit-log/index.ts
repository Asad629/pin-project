import { renderAuditMessage } from "@/lib/audit/events";
import { getTenantId } from "@/lib/tenantContext";
import { validate } from "@/middleware/validate";
import { authenticate, requirePermission } from "@/middleware/withAuth";
import { asyncHandler } from "@/utils/asyncHandler";
import { auditLogQuerySchema } from "@pin/contracts/audit-logs";
import prisma from "@pin/database";
import type { Prisma } from "@pin/database/generated/client";
import express from "express";

const router = express.Router();

router.get(
  "/",
  authenticate,
  requirePermission("settings.write"),
  validate({ query: auditLogQuerySchema }),
  asyncHandler(async (req, res) => {
    const { limit, offset, resource, actorId, from, to } =
      auditLogQuerySchema.parse(req.query);

    const where: Prisma.AuditLogWhereInput = {
      tenantId: getTenantId(),
      ...(resource && { resource: String(resource) }),
      ...(actorId && { actorId: String(actorId) }),
      ...((from || to) && {
        occurredAt: {
          ...(from && { gte: new Date(String(from)) }),
          ...(to && {
            lte: new Date(new Date(String(to)).getTime() + 86400000),
          }),
        },
      }),
    };

    const [logs, totalCount] = await prisma.$transaction([
      prisma.auditLog.findMany({
        where,
        orderBy: { occurredAt: "desc" },
        take: limit,
        skip: offset,
      }),
      prisma.auditLog.count({ where }),
    ]);

    const data = logs.map((entry) => ({
      ...entry,
      message: renderAuditMessage(entry.action, {
        resourceName: entry.resourceName,
        data: entry.data as Record<string, unknown> | null,
      }),
    }));

    res.json({ data, meta: { totalCount } });
  }),
);

export default router;
