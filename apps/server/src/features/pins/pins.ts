import { validate } from "@/middleware/validate";
import { authenticate, requirePermission } from "@/middleware/withAuth";
import { asyncHandler } from "@/utils/asyncHandler";
import Boom from "@hapi/boom";
import {
  mediaOperationSchema,
  paginationRequestSchema,
} from "@pin/contracts/common";
import {
  assignPinRequestSchema,
  bulkPinIdsRequestSchema,
  cancelPinInstanceRequestSchema,
  changePinStatusRequestSchema,
  convertPinToIncidentRequestSchema,
  createPinRequestSchema,
  pinListQuerySchema,
  pinSearchQuerySchema,
  resolvePinRequestSchema,
  updatePinRequestSchema,
} from "@pin/contracts/pins";
import prisma from "@pin/database";
import express from "express";

import { assertProjectAccess } from "@/features/project/services/access";
import type { RequestContext } from "@/middleware/withAuth";
import { pinListInclude } from "@/utils/commonIncludes";
import {
  assertTenantLevelIdsExist,
  assertTenantRecordExists,
  assertTenantRecordsExist,
} from "@/utils/security";
import { cancelInstance } from "../series";
import {
  bulkRemove,
  bulkRestore,
  changeStatus,
  countPinLogs,
  create,
  getPinDetails,
  getPinLogs,
  markComplete,
  reassign,
  remove,
  searchPins,
  update,
} from "./services";
import { convertToIncident } from "./services/incidentService";
import { generatePinPdf } from "./services/pdfService";
import {
  buildOwnershipCounts,
  buildVisibility,
  buildWhereClause,
} from "./services/pinFilterBuilder";
import {
  handleGroupsOnlyFeed,
  handleMixedFeed,
  handleNonActiveList,
  handleSimplePinList,
} from "./services/pinListHandlers";
const router = express.Router();

type PinAccessState = "active" | "deleted";

function pinDeletedAtWhere(state: PinAccessState) {
  return state === "deleted"
    ? { deletedAt: { not: null } }
    : { deletedAt: null };
}

async function assertPinAccess(
  pinId: string,
  ctx: RequestContext,
  state: PinAccessState = "active",
) {
  const deletedAtWhere = pinDeletedAtWhere(state);
  const pin = await prisma.pin.findFirst({
    where: { id: pinId, ...deletedAtWhere },
    select: { id: true },
  });
  if (!pin) throw Boom.notFound("Pin not found");

  const count = await prisma.pin.count({
    where: { id: pinId, ...deletedAtWhere, ...buildVisibility(ctx) },
  });
  if (!count) throw Boom.forbidden("Insufficient pin access");
}

async function assertPinIdsAccess(
  pinIds: string[],
  ctx: RequestContext,
  state: PinAccessState = "active",
) {
  const uniqueIds = [...new Set(pinIds)];
  if (uniqueIds.length === 0) return;
  const deletedAtWhere = pinDeletedAtWhere(state);

  const count = await prisma.pin.count({
    where: {
      id: { in: uniqueIds },
      ...deletedAtWhere,
      ...buildVisibility(ctx),
    },
  });

  if (count !== uniqueIds.length) {
    throw Boom.forbidden("Insufficient pin access");
  }
}

async function assertPinRelationIds(data: Record<string, any>) {
  await assertTenantRecordExists("user", data.assigneeId, "assignee", {
    deletedAt: null,
  });
  await assertTenantRecordExists("user", data.reportedById, "reporter", {
    deletedAt: null,
  });
  await assertTenantRecordExists("department", data.departmentId, "department");
  await assertTenantRecordExists("equipment", data.equipmentId, "equipment");
  await assertTenantRecordExists("inventory", data.inventoryId, "inventory", {
    deletedAt: null,
  });
  await assertTenantRecordExists("locations", data.locationId, "location", {
    deletedAt: null,
  });
  await assertTenantRecordExists("pinGroup", data.groupId, "pin group", {
    deletedAt: null,
  });
  await assertTenantRecordExists("project", data.projectId, "project", {
    deletedAt: null,
  });
  await assertTenantLevelIdsExist([data.levelId]);
  await assertTenantRecordsExist("media", data.mediaIds ?? [], "media");
  await assertTenantRecordsExist("user", data.followerIds ?? [], "followers", {
    deletedAt: null,
  });
  await assertTenantRecordsExist("user", data.followers ?? [], "followers", {
    deletedAt: null,
  });
}

router.get(
  "/map",
  authenticate,
  requirePermission("pins.read"),
  asyncHandler(async (req, res) => {
    const filters = pinListQuerySchema.parse(req.query);

    if (!filters.levelId) {
      throw Boom.badRequest("levelId is required for map view");
    }

    const ctx = req.ctx!;
    const whereClause = buildWhereClause(ctx, filters);

    const [pins, counts] = await Promise.all([
      prisma.pin.findMany({
        where: whereClause,
        include: pinListInclude,
        orderBy: { createdAt: "desc" },
      }),
      buildOwnershipCounts(ctx, filters),
    ]);

    res.json({ data: pins, meta: { totalCount: pins.length, counts } });
  }),
);

router.get(
  "/list",
  authenticate,
  requirePermission("pins.read"),
  asyncHandler(async (req, res) => {
    const filters = pinListQuerySchema.parse(req.query);
    const filterCtx = req.ctx!;

    const handlerCtx = {
      prisma,
      filterCtx,
      filters,
    };

    const isNonActiveFilter =
      filters.isCompleted || filters.status === "CANCELLED";

    if (isNonActiveFilter) {
      return handleNonActiveList(handlerCtx, res);
    }

    if (filters.groupsOnly) {
      return handleGroupsOnlyFeed(handlerCtx, res);
    }

    if (!filters.showGroups) {
      return handleSimplePinList(handlerCtx, res);
    }

    return handleMixedFeed(handlerCtx, res);
  }),
);

router
  .get(
    "/search",
    authenticate,
    requirePermission("pins.read"),
    asyncHandler(async (req, res) => {
      const filters = pinSearchQuerySchema.parse(req.query);
      const query = filters.q?.trim() || "";

      const result = await searchPins(query, req.ctx!, filters);
      res.json({ data: result.data, meta: result.meta });
    }),
  )
  .get(
    "/:id/pdf",
    authenticate,
    requirePermission("pins.read"),
    asyncHandler(async (req, res) => {
      const { id } = req.params;
      const { buffer, title } = await generatePinPdf(id, req.ctx!);

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="pin-${title.replace(
          /[^a-zA-Z0-9-_ ]/g,
          "",
        )}.pdf"`,
      );
      res.send(buffer);
    }),
  )
  .get(
    "/:id",
    authenticate,
    requirePermission("pins.read"),
    asyncHandler(async (req, res) => {
      const { id } = req.params;
      const pin = await getPinDetails(id, req.ctx!);
      res.json({ data: pin });
    }),
  )
  .get(
    "/:id/logs",
    authenticate,
    requirePermission("pins.read"),
    asyncHandler(async (req, res) => {
      const { id } = req.params;
      await assertPinAccess(id, req.ctx!);
      const hasPagination =
        req.query.limit !== undefined || req.query.offset !== undefined;

      if (!hasPagination) {
        const pinLogs = await getPinLogs(id);
        res.json({ data: pinLogs });
        return;
      }

      const pagination = paginationRequestSchema.parse(req.query);
      const [pinLogs, totalCount] = await Promise.all([
        getPinLogs(id, pagination),
        countPinLogs(id),
      ]);
      res.json({ data: pinLogs, meta: { totalCount } });
    }),
  )
  .post(
    "/",
    validate({
      body: createPinRequestSchema,
    }),
    authenticate,
    requirePermission("pins.write"),
    asyncHandler(async (req, res) => {
      await assertPinRelationIds(req.body);
      if (req.body.projectId) {
        await assertProjectAccess(req.body.projectId, req.user!.id);
      }

      const pin = await create({ ...req.body, reportedById: req.user!.id });
      res.status(201).json({ data: pin });
    }),
  )
  .patch(
    "/:id",
    validate({
      body: updatePinRequestSchema,
    }),
    authenticate,
    requirePermission("pins.write"),
    asyncHandler(async (req, res) => {
      const { id } = req.params;
      const user = req.user!;
      await assertPinAccess(
        id,
        req.ctx!,
        req.body.deletedAt === null ? "deleted" : "active",
      );
      await assertPinRelationIds(req.body);
      const pin = await update(id, req.body, user);
      res.json({ data: pin });
    }),
  )
  .post(
    "/:id/status",
    validate({
      body: changePinStatusRequestSchema,
    }),
    authenticate,
    requirePermission("pins.write"),
    asyncHandler(async (req, res) => {
      const { id } = req.params;
      const user = req.user!;
      await assertPinAccess(id, req.ctx!);
      const pin = await changeStatus(id, req.body, user);
      res.json({ data: pin });
    }),
  )
  .post(
    "/:id/assign",
    validate({
      body: assignPinRequestSchema,
    }),
    authenticate,
    asyncHandler(async (req, res) => {
      const { id } = req.params;
      const user = req.user!;
      const isSelfAssign = req.body.assigneeId === req.ctx!.userId;
      if (!isSelfAssign && !req.permissions?.includes("pins.reassign")) {
        throw Boom.forbidden("Insufficient permissions");
      }
      await assertPinAccess(id, req.ctx!);
      await assertTenantRecordExists("user", req.body.assigneeId, "assignee", {
        deletedAt: null,
      });
      const pin = await reassign(id, req.body, user);
      res.json({ data: pin });
    }),
  )
  .post(
    "/:id/resolve",
    validate({
      body: resolvePinRequestSchema,
    }),
    authenticate,
    requirePermission("pins.write"),
    asyncHandler(async (req, res) => {
      const { id } = req.params;
      const user = req.user!;
      await assertPinAccess(id, req.ctx!);
      await assertTenantRecordsExist("media", req.body.mediaIds ?? [], "media");
      await markComplete(id, req.body, user);
      res.status(204).send();
    }),
  )
  .post(
    "/:id/cancel-instance",
    validate({
      body: cancelPinInstanceRequestSchema,
    }),
    authenticate,
    requirePermission("pins.write"),
    asyncHandler(async (req, res) => {
      const { id } = req.params;
      const user = req.user!;
      await assertPinAccess(id, req.ctx!);
      await cancelInstance(id, req.body.reason, user);
      res.status(204).send();
    }),
  )
  .post(
    "/bulk-delete",
    validate({
      body: bulkPinIdsRequestSchema,
    }),
    authenticate,
    requirePermission("pins.delete"),
    asyncHandler(async (req, res) => {
      await assertPinIdsAccess(req.body.pinIds, req.ctx!);
      const result = await bulkRemove(req.body.pinIds);
      res.json({ data: result });
    }),
  )
  .post(
    "/bulk-restore",
    validate({
      body: bulkPinIdsRequestSchema,
    }),
    authenticate,
    requirePermission("pins.write"),
    asyncHandler(async (req, res) => {
      await assertPinIdsAccess(req.body.pinIds, req.ctx!, "deleted");
      const result = await bulkRestore(req.body.pinIds);
      res.json({ data: result });
    }),
  )
  .delete(
    "/:id",
    authenticate,
    requirePermission("pins.delete"),
    asyncHandler(async (req, res) => {
      const { id } = req.params;
      await assertPinAccess(id, req.ctx!);
      const pin = await prisma.pin.findFirst({
        where: { id },
        select: { convertedFromPinAt: true },
      });

      if (pin?.convertedFromPinAt) {
        throw Boom.forbidden(
          "This pin has been converted to an incident and cannot be deleted",
        );
      }

      await remove(id);
      res.status(204).send();
    }),
  )
  .post(
    "/:id/media",
    validate({
      body: mediaOperationSchema,
    }),
    authenticate,
    requirePermission("pins.write"),
    asyncHandler(async (req, res) => {
      const { id } = req.params;
      const { operation, mediaIds } = req.body;
      await assertPinAccess(id, req.ctx!);
      await assertTenantRecordsExist("media", mediaIds, "media");

      const mediaUpdate =
        operation === "add"
          ? { connect: mediaIds.map((id: string) => ({ id })) }
          : { disconnect: mediaIds.map((id: string) => ({ id })) };

      await prisma.pin.update({
        where: { id, deletedAt: null },
        data: { media: mediaUpdate },
      });

      res.status(204).send();
    }),
  );

router.post(
  "/:id/convert-to-incident",
  validate({ body: convertPinToIncidentRequestSchema }),
  authenticate,
  requirePermission("incidents.write"),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { incidentType, incidentSubcategory, followerIds } = req.body;
    const user = req.user!;

    await assertPinAccess(id, req.ctx!);
    await assertTenantRecordsExist("user", followerIds ?? [], "followers", {
      deletedAt: null,
    });

    const incident = await convertToIncident({
      pinId: id,
      followerIds,
      incidentType,
      incidentSubcategory,
      convertedBy: user.id,
    });

    res.json({ data: incident });
  }),
);

export default router;
