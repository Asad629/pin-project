import { validate } from "@/middleware/validate";
import {
  authenticate,
  requirePermission,
  type RequestContext,
} from "@/middleware/withAuth";
import { asyncHandler } from "@/utils/asyncHandler";
import {
  assertTenantLevelIdsExist,
  assertTenantRecordExists,
  assertTenantRecordsExist,
} from "@/utils/security";
import Boom from "@hapi/boom";
import {
  followerIdsRequestSchema,
  mediaOperationSchema,
  paginationRequestSchema,
} from "@pin/contracts/common";
import {
  changeIncidentStatusRequestSchema,
  closeIncidentRequestSchema,
  createIncidentReportRequestSchema,
  createIncidentRequestSchema,
  incidentListQuerySchema,
  incidentSearchQuerySchema,
  updateIncidentReportItemRequestSchema,
  updateIncidentRequestSchema,
} from "@pin/contracts/incidents";
import prisma from "@pin/database";
import express from "express";
import {
  changeStatus,
  closeIncident,
  countIncidentLogs,
  create,
  getIncidentDetails,
  getIncidentLogs,
  update,
  updateFollowers,
} from "./services/crud";
import { buildIncidentVisibility } from "./services/incidentFilterBuilder";
import { generateIncidentPdf } from "./services/pdfService";
import {
  createReport,
  deleteReport,
  listReports,
  updateReportItem,
} from "./services/reportService";
import {
  listIncidents,
  mapIncidents,
  searchIncidents,
} from "./services/search";

async function assertIncidentAccess(incidentId: string, ctx: RequestContext) {
  const count = await prisma.incident.count({
    where: {
      id: incidentId,
      deletedAt: null,
      ...buildIncidentVisibility(ctx),
    },
  });
  if (!count) throw Boom.forbidden("Insufficient permissions");
}

async function assertIncidentRelationIds(data: Record<string, any>) {
  await assertTenantRecordExists("user", data.assigneeId, "assignee", {
    deletedAt: null,
  });
  await assertTenantRecordExists("user", data.reportedById, "reporter", {
    deletedAt: null,
  });
  await assertTenantRecordExists("equipment", data.equipmentId, "equipment");
  await assertTenantRecordExists("locations", data.locationId, "location", {
    deletedAt: null,
  });
  await assertTenantLevelIdsExist([data.levelId]);
  await assertTenantRecordsExist("media", data.mediaIds ?? [], "media");
  await assertTenantRecordsExist("user", data.followerIds ?? [], "followers", {
    deletedAt: null,
  });
}

const router = express.Router();

router.get(
  "/list",
  authenticate,
  asyncHandler(async (req, res) => {
    const filters = incidentListQuerySchema.parse(req.query);
    const result = await listIncidents(req.ctx!, filters);
    res.json({ data: result.data, meta: result.meta });
  }),
);

router.get(
  "/map",
  authenticate,
  asyncHandler(async (req, res) => {
    const filters = incidentListQuerySchema.parse(req.query);

    if (!filters.levelId) {
      throw Boom.badRequest("levelId is required for map view");
    }

    const result = await mapIncidents(req.ctx!, filters);
    res.json({ data: result.data, meta: result.meta });
  }),
);

router.get(
  "/search",
  authenticate,
  asyncHandler(async (req, res) => {
    const filters = incidentSearchQuerySchema.parse(req.query);
    const query = filters.q?.trim() || "";

    const result = await searchIncidents(query, req.ctx!, filters);
    res.json({ data: result.data, meta: result.meta });
  }),
);

router
  .get(
    "/:id/pdf",
    authenticate,
    asyncHandler(async (req, res) => {
      const { id } = req.params;
      await assertIncidentAccess(id, req.ctx!);
      const { buffer, caseId } = await generateIncidentPdf(id);

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="incident-${caseId}.pdf"`,
      );
      res.send(buffer);
    }),
  )
  .get(
    "/:id",
    authenticate,
    asyncHandler(async (req, res) => {
      const { id } = req.params;

      await assertIncidentAccess(id, req.ctx!);
      const incident = await getIncidentDetails(id);
      res.json({ data: incident });
    }),
  )
  .get(
    "/:id/logs",
    authenticate,
    asyncHandler(async (req, res) => {
      const { id } = req.params;
      await assertIncidentAccess(id, req.ctx!);
      const hasPagination =
        req.query.limit !== undefined || req.query.offset !== undefined;

      if (!hasPagination) {
        const incidentLogs = await getIncidentLogs(id);
        res.json({ data: incidentLogs });
        return;
      }

      const pagination = paginationRequestSchema.parse(req.query);
      const [incidentLogs, totalCount] = await Promise.all([
        getIncidentLogs(id, pagination),
        countIncidentLogs(id),
      ]);
      res.json({ data: incidentLogs, meta: { totalCount } });
    }),
  )
  .post(
    "/",
    validate({ body: createIncidentRequestSchema }),
    authenticate,
    requirePermission("incidents.write"),
    asyncHandler(async (req, res) => {
      await assertIncidentRelationIds(req.body);
      const incident = await create({
        ...req.body,
        reportedById: req.user!.id,
      });
      res.status(201).json({ data: incident });
    }),
  )
  .put(
    "/:id",
    validate({ body: updateIncidentRequestSchema }),
    authenticate,
    asyncHandler(async (req, res) => {
      const { id } = req.params;
      const user = req.user!;
      await assertIncidentAccess(id, req.ctx!);
      await assertIncidentRelationIds(req.body);
      const incident = await update(id, req.body, user);
      res.json({ data: incident });
    }),
  )
  .get(
    "/:id/reports",
    authenticate,
    asyncHandler(async (req, res) => {
      const { id } = req.params;
      await assertIncidentAccess(id, req.ctx!);
      const reports = await listReports(id);
      res.json({ data: reports });
    }),
  )
  .post(
    "/:id/reports",
    validate({ body: createIncidentReportRequestSchema }),
    authenticate,
    asyncHandler(async (req, res) => {
      const { id } = req.params;
      const user = req.user!;

      await assertIncidentAccess(id, req.ctx!);

      const report = await createReport(id, req.body, user.id);
      res.status(201).json({ data: report });
    }),
  )
  .put(
    "/:id/reports/:reportId",
    validate({ body: updateIncidentReportItemRequestSchema }),
    authenticate,
    asyncHandler(async (req, res) => {
      const { id, reportId } = req.params;
      const user = req.user!;

      await assertIncidentAccess(id, req.ctx!);

      const report = await updateReportItem(id, reportId, req.body, user.id);
      res.json({ data: report });
    }),
  )
  .delete(
    "/:id/reports/:reportId",
    authenticate,
    asyncHandler(async (req, res) => {
      const { id, reportId } = req.params;
      const user = req.user!;

      await assertIncidentAccess(id, req.ctx!);

      await deleteReport(id, reportId, user.id);
      res.status(204).send();
    }),
  )
  .put(
    "/:id/status",
    validate({ body: changeIncidentStatusRequestSchema }),
    authenticate,
    asyncHandler(async (req, res) => {
      const { id } = req.params;
      const user = req.user!;
      await assertIncidentAccess(id, req.ctx!);
      const incident = await changeStatus(id, req.body.status, user);
      res.json({ data: incident });
    }),
  )
  .post(
    "/:id/close",
    validate({ body: closeIncidentRequestSchema }),
    authenticate,
    requirePermission("incidents.close"),
    asyncHandler(async (req, res) => {
      const { id } = req.params;
      const user = req.user!;

      await assertIncidentAccess(id, req.ctx!);
      const incident = await closeIncident(id, req.body, user);
      res.json({ data: incident });
    }),
  )
  .post(
    "/:id/media",
    validate({ body: mediaOperationSchema }),
    authenticate,
    asyncHandler(async (req, res) => {
      const { id } = req.params;
      const { operation, mediaIds } = req.body;

      await assertIncidentAccess(id, req.ctx!);
      await assertTenantRecordsExist("media", mediaIds, "media");

      const mediaUpdate =
        operation === "add"
          ? { connect: mediaIds.map((mid: string) => ({ id: mid })) }
          : { disconnect: mediaIds.map((mid: string) => ({ id: mid })) };

      await prisma.incident.update({
        where: { id, deletedAt: null },
        data: { media: mediaUpdate },
      });

      res.status(204).send();
    }),
  )
  .put(
    "/:id/followers",
    validate({ body: followerIdsRequestSchema }),
    authenticate,
    asyncHandler(async (req, res) => {
      const { id } = req.params;
      const user = req.user!;
      await assertIncidentAccess(id, req.ctx!);
      const { followerIds } = req.body;
      await assertTenantRecordsExist("user", followerIds, "followers", {
        deletedAt: null,
      });

      const incident = await updateFollowers(id, followerIds, user.id);
      res.json({ data: incident });
    }),
  );

export default router;
