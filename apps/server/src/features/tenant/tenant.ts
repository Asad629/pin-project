import { normalizeEmail } from "@/features/auth/auth.helpers";
import { syncBroadcastChannel } from "@/features/chat/streamClient";
import { renderAuditMessage } from "@/lib/audit/events";
import { createPlatformAuditLog } from "@/lib/platformAuditLog";
import { PERMISSION_ACTIONS } from "@/lib/rbac/permissions";
import { getTenantId, runWithTenant } from "@/lib/tenantContext";
import { log } from "@/middleware/logger";
import { requireSuperAdmin } from "@/middleware/requireSuperAdmin";
import { validate } from "@/middleware/validate";
import { welcomeEmail } from "@/templates/emails/index.js";
import { asyncHandler } from "@/utils/asyncHandler";
import { tenantConfigInclude } from "@/utils/commonIncludes";
import { sendEmail } from "@/utils/sendEmail";
import Boom from "@hapi/boom";
import { getMapData } from "@mappedin/mappedin-js";
import {
  createTenantRequestSchema,
  updateTenantRequestSchema,
} from "@pin/contracts/tenants";
import prisma, { unscopedPrisma } from "@pin/database";
import express from "express";

const router = express.Router();

function formatTenantDetail(tenant: any) {
  return {
    id: tenant.id,
    code: tenant.code,
    name: tenant.name,
    logoUrl: tenant.logoUrl,
    timezone: tenant.timezone,
    active: tenant.active,
    plan: tenant.plan,
    showDispatchCallOption: tenant.showDispatchCallOption,
    dispatchPhoneNumber: tenant.dispatchPhoneNumber,
    createdAt: tenant.createdAt,
    updatedAt: tenant.updatedAt,
    mapConfig: {
      mapId: tenant.mappedInMapId,
      key: tenant.mappedInClientId,
      defaultBearing: tenant.mapDefaultBearing,
      defaultZoom: tenant.mapDefaultZoom,
      defaultPitch: tenant.mapDefaultPitch,
      minZoom: tenant.mapMinZoom,
    },
    levels: tenant.levels ?? [],
  };
}

router.use(requireSuperAdmin);

router.get(
  "/",
  asyncHandler(async (_req, res) => {
    const tenants = await unscopedPrisma.tenant.findMany({
      orderBy: { createdAt: "desc" },
      omit: { mappedInClientSecret: true },
    });

    res.json({ data: tenants });
  }),
);

router.get(
  "/audit-logs",
  asyncHandler(async (_req, res) => {
    const logs = await unscopedPrisma.platformAuditLog.findMany({
      orderBy: { occurredAt: "desc" },
    });

    const data = logs.map((entry) => ({
      ...entry,
      message: renderAuditMessage(entry.action, {
        resourceName: entry.resourceName,
        data: entry.data as Record<string, unknown> | null,
      }),
    }));

    res.json({ data });
  }),
);

router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const tenant = await unscopedPrisma.tenant.findFirst({
      where: { id: req.params.id },
      include: tenantConfigInclude,
    });

    if (!tenant) {
      throw Boom.notFound("Tenant not found");
    }

    res.json({ data: formatTenantDetail(tenant) });
  }),
);

router.post(
  "/",
  validate({
    body: createTenantRequestSchema,
  }),
  asyncHandler(async (req, res) => {
    const { adminUser, ...tenantData } = req.body;

    const newTenant = await unscopedPrisma.tenant.create({
      data: tenantData,
    });

    try {
      await runWithTenant(newTenant, async () => {
        const email = normalizeEmail(adminUser.email);

        const department = await prisma.department.create({
          data: {
            name: "General",
            icon: "Building2",
            color: "#6B7280",
            tenantId: getTenantId(),
          },
        });

        const adminRole = await prisma.role.create({
          data: {
            name: "Admin",
            tenantId: getTenantId(),
            scope: "ALL",
            permissions: [...PERMISSION_ACTIONS],
            isLocked: true,
            defaultOwnership: "team",
            notifyDepartmentPins: true,
          },
        });

        await prisma.user.create({
          data: {
            firstName: adminUser.firstName,
            lastName: adminUser.lastName,
            email,
            roleId: adminRole.id,
            tenantId: getTenantId(),
            credentials: {
              create: { password: null, tenantId: getTenantId() },
            },
            departments: {
              connect: { id: department.id },
            },
          },
        });

        await sendEmail({
          to: email,
          subject: "Welcome to Pin!",
          text: `Welcome to Pin x ${newTenant.name}. Open Pin and sign in with this email address.`,
          html: welcomeEmail({ tenantName: newTenant.name }),
          tenantId: newTenant.id,
          templateName: "welcome",
        });

        syncBroadcastChannel().catch((err) =>
          log.error({ err }, "Failed to create broadcast channel"),
        );
      });
    } catch (err) {
      await unscopedPrisma.tenant.delete({ where: { id: newTenant.id } });
      throw err;
    }

    if (req.audit) {
      createPlatformAuditLog({
        actor: req.audit,
        action: "tenant.create",
        resource: "tenant",
        resourceId: newTenant.id,
        resourceName: newTenant.name,
      });
    }

    const { mappedInClientSecret: _secret, ...safeTenant } = newTenant;
    res.status(201).json({ data: safeTenant });
  }),
);

router.put(
  "/:id",
  validate({
    body: updateTenantRequestSchema,
  }),
  asyncHandler(async (req, res) => {
    const { levels, ...tenantData } = req.body;
    const tenantId = req.params.id;

    const result = await unscopedPrisma.$transaction(async (tx) => {
      const updated = await tx.tenant.update({
        where: { id: tenantId },
        data: tenantData,
        omit: {
          mappedInClientSecret: true,
        },
      });

      if (levels && levels.length > 0) {
        const mappedinIds: string[] = [];

        for (const level of levels) {
          mappedinIds.push(level.mappedinId);

          await tx.tenantLevel.upsert({
            where: {
              tenantId_mappedinId: {
                tenantId,
                mappedinId: level.mappedinId,
              },
            },
            create: {
              tenantId,
              mappedinId: level.mappedinId,
              name: level.name,
              shortName: level.shortName || null,
              sortOrder: level.sortOrder,
              isDefault: level.isDefault || false,
            },
            update: {
              name: level.name,
              shortName: level.shortName || null,
              sortOrder: level.sortOrder,
              isDefault: level.isDefault || false,
            },
          });
        }

        await tx.tenantLevel.deleteMany({
          where: {
            tenantId,
            mappedinId: { notIn: mappedinIds },
          },
        });
      }

      return updated;
    });

    if (req.audit) {
      createPlatformAuditLog({
        actor: req.audit,
        action: "tenant.update",
        resource: "tenant",
        resourceId: tenantId,
        resourceName: result.name,
      });
    }

    res.json({ data: result });
  }),
);

router.post(
  "/:id/levels/sync",
  asyncHandler(async (req, res) => {
    const tenant = await unscopedPrisma.tenant.findFirst({
      where: { id: req.params.id },
      include: tenantConfigInclude,
    });

    if (!tenant) {
      throw Boom.notFound("Tenant not found");
    }

    const mapData = await getMapData({
      mapId: tenant.mappedInMapId,
      key: tenant.mappedInClientId,
      secret: tenant.mappedInClientSecret,
    });

    const floors = mapData.getByType("floor");
    if (!floors || floors.length === 0) {
      throw Boom.badRequest("No floors found in Mappedin");
    }

    const existingByMappedinId = new Map(
      tenant.levels.map((l) => [l.mappedinId, l]),
    );

    const levels = floors.map(
      (floor: { id: string; name?: string; shortName?: string }, i: number) => {
        const existing = existingByMappedinId.get(floor.id);
        return {
          mappedinId: floor.id,
          name: floor.name || `Floor ${i + 1}`,
          shortName: floor.shortName || null,
          sortOrder: i,
          isDefault: existing?.isDefault || false,
        };
      },
    );

    if (req.audit) {
      createPlatformAuditLog({
        actor: req.audit,
        action: "tenant.sync_levels",
        resource: "tenant",
        resourceId: req.params.id,
        resourceName: tenant.name,
      });
    }

    res.json({
      data: {
        levels,
        message: `Found ${levels.length} levels. Click Save to apply.`,
      },
    });
  }),
);

export default router;
