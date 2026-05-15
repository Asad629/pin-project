import { validate } from "@/middleware/validate";
import { authenticate, requirePermission } from "@/middleware/withAuth";
import { asyncHandler } from "@/utils/asyncHandler";
import { updateMediaRelation } from "@/utils/mediaOperations";
import { getRelatedPins } from "@/utils/relatedPins";
import Boom from "@hapi/boom";
import { mediaOperationSchema, nearbyQuerySchema } from "@pin/contracts/common";
import {
  createInventoryRequestSchema,
  inventoryListByDepartmentQuerySchema,
  inventoryListQuerySchema,
  updateInventoryRequestSchema,
} from "@pin/contracts/inventory";
import prisma from "@pin/database";
import express from "express";
import {
  createInventory,
  deleteInventory,
  getInventoryById,
  getInventoryList,
  getInventoryLogs,
  getInventoryMap,
  getNearbyInventory,
  listInventory,
  searchInventory,
  updateInventory,
} from "./services/crud";

const router = express.Router();

router
  .get(
    "/",
    authenticate,
    requirePermission("inventory.read"),
    asyncHandler(async (req, res) => {
      const { departmentIds } = inventoryListByDepartmentQuerySchema.parse(
        req.query,
      );
      res.json(await listInventory(departmentIds));
    }),
  )
  .get(
    "/:id/pins",
    authenticate,
    requirePermission("inventory.read"),
    asyncHandler(async (req, res) => {
      const { id } = req.params;
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;

      const inventory = await prisma.inventory.findFirst({
        where: { id },
        select: { id: true },
      });

      if (!inventory) {
        throw Boom.notFound("Inventory not found");
      }

      res.json(
        await getRelatedPins({
          where: {
            inventoryId: id,
            deletedAt: null,
            status: { not: "CANCELLED" },
          },
          ctx: req.ctx!,
          limit,
          offset,
        }),
      );
    }),
  )
  .get(
    "/:id/logs",
    authenticate,
    requirePermission("inventory.read"),
    asyncHandler(async (req, res) => {
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;
      res.json(await getInventoryLogs(req.params.id, limit, offset));
    }),
  )
  .get(
    "/map",
    authenticate,
    requirePermission("inventory.read"),
    asyncHandler(async (req, res) => {
      const filters = inventoryListQuerySchema.parse(req.query);
      res.json(await getInventoryMap(filters));
    }),
  )
  .get(
    "/list",
    authenticate,
    requirePermission("inventory.read"),
    asyncHandler(async (req, res) => {
      const filters = inventoryListQuerySchema.parse(req.query);
      res.json(await getInventoryList(filters));
    }),
  )
  .get(
    "/search",
    authenticate,
    requirePermission("inventory.read"),
    asyncHandler(async (req, res) => {
      const { q, limit = "20", offset = "0" } = req.query;
      if (!q || typeof q !== "string") {
        return res.json({ data: [], meta: { totalCount: 0 } });
      }
      res.json(
        await searchInventory(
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
    requirePermission("inventory.read"),
    asyncHandler(async (req, res) => {
      const { lat, lon, limit } = nearbyQuerySchema.parse(req.query);
      res.json(await getNearbyInventory(lat, lon, limit));
    }),
  )
  .get(
    "/:id",
    authenticate,
    requirePermission("inventory.read"),
    asyncHandler(async (req, res) => {
      res.json(await getInventoryById(req.params.id, req.ctx!));
    }),
  )
  .post(
    "/",
    validate({
      body: createInventoryRequestSchema,
    }),
    authenticate,
    requirePermission("inventory.write"),
    asyncHandler(async (req, res) => {
      const result = await createInventory(req.body, req.user!.id);
      res.status(201).json(result);
    }),
  )
  .put(
    "/:id",
    validate({
      body: updateInventoryRequestSchema,
    }),
    authenticate,
    requirePermission("inventory.write"),
    asyncHandler(async (req, res) => {
      res.json(await updateInventory(req.params.id, req.body, req.user!.id));
    }),
  )
  .post(
    "/:id/media",
    validate({ body: mediaOperationSchema }),
    authenticate,
    requirePermission("inventory.write"),
    asyncHandler(async (req, res) => {
      const { operation, mediaIds } = req.body;
      await updateMediaRelation(
        "inventory",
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
    requirePermission("inventory.delete"),
    asyncHandler(async (req, res) => {
      await deleteInventory(req.params.id, req.user!.id);
      res.status(204).send();
    }),
  );

export default router;
