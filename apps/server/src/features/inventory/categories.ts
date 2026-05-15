import { validate } from "@/middleware/validate";
import { authenticate, requirePermission } from "@/middleware/withAuth";
import { asyncHandler } from "@/utils/asyncHandler";
import Boom from "@hapi/boom";
import {
  inventoryCategoryListQuerySchema,
  inventoryCategoryRequestSchema,
} from "@pin/contracts/inventory";
import prisma from "@pin/database";
import express from "express";

const router = express.Router();

function hasListControls(query: Record<string, unknown>) {
  return ["q", "limit", "offset"].some((key) =>
    Object.prototype.hasOwnProperty.call(query, key),
  );
}

router
  .get(
    "/",
    authenticate,
    requirePermission("inventory.read"),
    asyncHandler(async (req, res) => {
      const shouldPaginate = hasListControls(req.query);
      const { q, limit, offset } = shouldPaginate
        ? inventoryCategoryListQuerySchema.parse(req.query)
        : { q: undefined, limit: undefined, offset: undefined };
      const where = q
        ? { name: { contains: q, mode: "insensitive" as const } }
        : {};

      const categories = await prisma.inventoryCategory.findMany({
        where,
        orderBy: { name: "asc" },
        include: { _count: { select: { inventory: true } } },
        ...(shouldPaginate ? { take: limit, skip: offset } : {}),
      });
      const data = categories.map(({ _count, ...c }) => ({
        ...c,
        inventoryCount: _count.inventory,
      }));

      if (!shouldPaginate) {
        res.json({ data });
        return;
      }

      const totalCount = await prisma.inventoryCategory.count({ where });

      res.json({ data, meta: { totalCount } });
    }),
  )
  .get(
    "/:id",
    authenticate,
    requirePermission("inventory.read"),
    asyncHandler(async (req, res) => {
      const { id } = req.params;
      const category = await prisma.inventoryCategory.findFirst({
        where: { id },
        include: { _count: { select: { inventory: true } } },
      });

      if (!category) {
        throw Boom.notFound("Category not found");
      }

      const { _count, ...rest } = category;
      res.json({ data: { ...rest, inventoryCount: _count.inventory } });
    }),
  )
  .post(
    "/",
    validate({
      body: inventoryCategoryRequestSchema,
    }),
    authenticate,
    requirePermission("inventory.write"),
    asyncHandler(async (req, res) => {
      const { name } = req.body;

      const existingCategory = await prisma.inventoryCategory.findFirst({
        where: {
          name: {
            equals: name,
            mode: "insensitive",
          },
        },
      });

      if (existingCategory) {
        throw Boom.conflict("A category with this name already exists");
      }

      const category = await prisma.inventoryCategory.create({
        data: { ...req.body },
      });

      res.status(201).json({ data: category });
    }),
  )
  .put(
    "/:id",
    validate({
      body: inventoryCategoryRequestSchema,
    }),
    authenticate,
    requirePermission("inventory.write"),
    asyncHandler(async (req, res) => {
      const { id } = req.params;
      const { name } = req.body;

      const category = await prisma.inventoryCategory.update({
        where: { id },
        data: { name },
      });

      res.json({ data: category });
    }),
  )
  .delete(
    "/:id",
    authenticate,
    requirePermission("inventory.delete"),
    asyncHandler(async (req, res) => {
      const { id } = req.params;

      const inventoryCount = await prisma.inventory.count({
        where: { categoryId: id },
      });

      if (inventoryCount > 0) {
        throw Boom.badRequest(
          `Cannot delete category: ${inventoryCount} inventory item(s) are currently assigned to it.`,
        );
      }

      await prisma.inventoryCategory.update({
        where: { id },
        data: { deletedAt: new Date() },
      });

      res.status(204).send();
    }),
  );

export default router;
