import { createAuditLog } from "@/lib/auditLog";
import { getTenantId } from "@/lib/tenantContext";
import { authenticatedRouteLimiter } from "@/middleware/rateLimiter";
import { validate } from "@/middleware/validate";
import { authenticate, requirePermission } from "@/middleware/withAuth";
import { asyncHandler } from "@/utils/asyncHandler";
import Boom from "@hapi/boom";
import { updateTenantSettingsRequestSchema } from "@pin/contracts/tenants";
import prisma from "@pin/database";
import express from "express";

const router = express.Router();

router.get(
  "/tenant",
  authenticatedRouteLimiter,
  authenticate,
  requirePermission("settings.write"),
  asyncHandler(async (_req, res) => {
    const tenant = await prisma.tenant.findFirst({
      where: { id: getTenantId() },
      select: {
        id: true,
        showDispatchCallOption: true,
        dispatchPhoneNumber: true,
        defaultQrDepartmentId: true,
      },
    });

    if (!tenant) {
      throw Boom.notFound("Tenant not found");
    }

    res.json({ data: tenant });
  }),
);

router.put(
  "/tenant",
  authenticatedRouteLimiter,
  validate({
    body: updateTenantSettingsRequestSchema,
  }),
  authenticate,
  requirePermission("settings.write"),
  asyncHandler(async (req, res) => {
    const updated = await prisma.tenant.update({
      where: { id: getTenantId() },
      data: req.body,
      select: {
        id: true,
        showDispatchCallOption: true,
        dispatchPhoneNumber: true,
        defaultQrDepartmentId: true,
      },
    });

    const auditData: Record<string, unknown> = {};
    if (req.body.showDispatchCallOption !== undefined) {
      auditData["Dispatch call option"] = req.body.showDispatchCallOption
        ? "enabled"
        : "disabled";
    }
    if (req.body.dispatchPhoneNumber !== undefined) {
      auditData["Dispatch phone number"] =
        req.body.dispatchPhoneNumber ?? "removed";
    }
    if (req.body.defaultQrDepartmentId !== undefined) {
      if (req.body.defaultQrDepartmentId) {
        const dept = await prisma.department.findFirst({
          where: { id: req.body.defaultQrDepartmentId },
          select: { name: true },
        });
        auditData["Default QR department"] = dept?.name ?? "unknown";
      } else {
        auditData["Default QR department"] = "removed";
      }
    }

    await createAuditLog({
      actor: req.audit!,
      action: "settings.update",
      resource: "settings",
      resourceId: updated.id,
      data: auditData,
    });

    res.json({ data: updated });
  }),
);

export default router;
