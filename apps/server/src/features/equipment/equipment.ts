import { validate } from "@/middleware/validate";
import { authenticate, requirePermission } from "@/middleware/withAuth";
import { asyncHandler } from "@/utils/asyncHandler";
import { updateMediaRelation } from "@/utils/mediaOperations";
import { getRelatedPins } from "@/utils/relatedPins";
import Boom from "@hapi/boom";
import { mediaOperationSchema, nearbyQuerySchema } from "@pin/contracts/common";
import {
  createEquipmentRequestSchema,
  equipmentListByDepartmentQuerySchema,
  equipmentListQuerySchema,
  updateEquipmentConditionRequestSchema,
  updateEquipmentRequestSchema,
} from "@pin/contracts/equipment";
import prisma from "@pin/database";
import express from "express";
import {
  createEquipment,
  deleteEquipment,
  getEquipmentById,
  getEquipmentInventory,
  getEquipmentList,
  getEquipmentLogs,
  getEquipmentMap,
  getNearbyEquipment,
  listEquipment,
  searchEquipment,
  updateCondition,
  updateEquipment,
} from "./services/crud";

const router = express.Router();

router.get(
  "/map",
  authenticate,
  requirePermission("equipment.read"),
  asyncHandler(async (req, res) => {
    const filters = equipmentListQuerySchema.parse(req.query);
    res.json(await getEquipmentMap(filters));
  }),
);

router.get(
  "/list",
  authenticate,
  requirePermission("equipment.read"),
  asyncHandler(async (req, res) => {
    const filters = equipmentListQuerySchema.parse(req.query);
    res.json(await getEquipmentList(filters));
  }),
);

router
  .get(
    "/",
    authenticate,
    requirePermission("equipment.read"),
    asyncHandler(async (req, res) => {
      const { departmentIds } = equipmentListByDepartmentQuerySchema.parse(
        req.query,
      );
      res.json(await listEquipment(departmentIds));
    }),
  )
  .get(
    "/search",
    authenticate,
    requirePermission("equipment.read"),
    asyncHandler(async (req, res) => {
      const { q, limit = "20", offset = "0" } = req.query;
      if (!q || typeof q !== "string") {
        return res.json({ data: [], meta: { totalCount: 0 } });
      }
      res.json(
        await searchEquipment(
          q.trim().toLowerCase(),
          Number(limit),
          Number(offset),
        ),
      );
    }),
  )
  .get(
    "/nearby",
    authenticate,
    requirePermission("equipment.read"),
    asyncHandler(async (req, res) => {
      const { lat, lon, limit } = nearbyQuerySchema.parse(req.query);
      res.json(await getNearbyEquipment(lat, lon, limit));
    }),
  )
  .get(
    "/:id",
    authenticate,
    requirePermission("equipment.read"),
    asyncHandler(async (req, res) => {
      res.json(await getEquipmentById(req.params.id, req.ctx!));
    }),
  )
  .get(
    "/:id/pins",
    authenticate,
    requirePermission("equipment.read"),
    asyncHandler(async (req, res) => {
      const { id } = req.params;
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;
      const completed = req.query.completed as string | undefined;

      const equipment = await prisma.equipment.findFirst({
        where: { id },
        select: { id: true },
      });

      if (!equipment) {
        throw Boom.notFound("Equipment not found");
      }

      const where: Record<string, unknown> = {
        equipmentId: id,
        deletedAt: null,
        status: { not: "CANCELLED" },
      };
      if (completed === "true") {
        where.completion = { isNot: null };
      } else if (completed === "false") {
        where.completion = null;
      }

      res.json(await getRelatedPins({ where, ctx: req.ctx!, limit, offset }));
    }),
  )
  .get(
    "/:id/inventory",
    authenticate,
    requirePermission("equipment.read"),
    asyncHandler(async (req, res) => {
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;
      res.json(await getEquipmentInventory(req.params.id, limit, offset));
    }),
  )
  .get(
    "/:id/logs",
    authenticate,
    requirePermission("equipment.read"),
    asyncHandler(async (req, res) => {
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;
      res.json(await getEquipmentLogs(req.params.id, limit, offset));
    }),
  )
  .post(
    "/",
    validate({
      body: createEquipmentRequestSchema,
    }),
    authenticate,
    requirePermission("equipment.write"),
    asyncHandler(async (req, res) => {
      const result = await createEquipment(req.body, req.user!.id);
      res.status(201).json(result);
    }),
  )
  .put(
    "/:id",
    validate({
      body: updateEquipmentRequestSchema,
    }),
    authenticate,
    requirePermission("equipment.write"),
    asyncHandler(async (req, res) => {
      const result = await updateEquipment(
        req.params.id,
        req.body,
        req.user!.id,
      );
      res.json(result);
    }),
  )
  .patch(
    "/:id/condition",
    validate({
      body: updateEquipmentConditionRequestSchema,
    }),
    authenticate,
    requirePermission("equipment.write"),
    asyncHandler(async (req, res) => {
      const { condition, notes } = req.body;
      res.json(
        await updateCondition(req.params.id, condition, notes, req.user!.id),
      );
    }),
  )
  .post(
    "/:id/media",
    validate({ body: mediaOperationSchema }),
    authenticate,
    requirePermission("equipment.write"),
    asyncHandler(async (req, res) => {
      const { operation, mediaIds } = req.body;
      await updateMediaRelation(
        "equipment",
        req.params.id,
        operation,
        mediaIds,
      );
      res.status(204).send();
    }),
  )
  .delete(
    "/:id",
    authenticate,
    requirePermission("equipment.delete"),
    asyncHandler(async (req, res) => {
      await deleteEquipment(req.params.id, req.user!.id);
      res.status(204).send();
    }),
  );

export default router;
