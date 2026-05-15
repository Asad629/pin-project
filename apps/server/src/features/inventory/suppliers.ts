import { uploadLogo } from "@/features/media/media-utils";
import { validate } from "@/middleware/validate";
import { authenticate, requirePermission } from "@/middleware/withAuth";
import { asyncHandler } from "@/utils/asyncHandler";
import Boom from "@hapi/boom";
import {
  createSupplierRequestSchema,
  supplierListQuerySchema,
  updateSupplierRequestSchema,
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
        ? supplierListQuerySchema.parse(req.query)
        : { q: undefined, limit: undefined, offset: undefined };
      const where = q
        ? { name: { contains: q, mode: "insensitive" as const } }
        : {};

      const suppliers = await prisma.inventorySupplier.findMany({
        where,
        orderBy: { name: "asc" },
        include: { _count: { select: { inventory: true } } },
        ...(shouldPaginate ? { take: limit, skip: offset } : {}),
      });
      const data = suppliers.map(({ _count, ...s }) => ({
        ...s,
        inventoryCount: _count.inventory,
      }));

      if (!shouldPaginate) {
        res.json({ data });
        return;
      }

      const totalCount = await prisma.inventorySupplier.count({ where });

      res.json({ data, meta: { totalCount } });
    }),
  )
  .get(
    "/:id",
    authenticate,
    requirePermission("inventory.read"),
    asyncHandler(async (req, res) => {
      const { id } = req.params;
      const supplier = await prisma.inventorySupplier.findFirst({
        where: { id },
        include: { _count: { select: { inventory: true } } },
      });

      if (!supplier) {
        throw Boom.notFound("Supplier not found");
      }

      const { _count, ...rest } = supplier;
      res.json({ data: { ...rest, inventoryCount: _count.inventory } });
    }),
  )
  .post(
    "/",
    validate({
      body: createSupplierRequestSchema,
    }),
    authenticate,
    requirePermission("inventory.write"),
    asyncHandler(async (req, res) => {
      const { logoFile, ...createData } = req.body;

      const existingSupplier = await prisma.inventorySupplier.findFirst({
        where: {
          name: {
            equals: createData.name,
            mode: "insensitive",
          },
        },
      });

      if (existingSupplier) {
        throw Boom.conflict("A supplier with this name already exists");
      }

      if (logoFile && logoFile.length > 0) {
        createData.logo = await uploadLogo(logoFile);
      }

      const supplier = await prisma.inventorySupplier.create({
        data: {
          ...createData,
        },
      });
      res.status(201).json({ data: supplier });
    }),
  )
  .put(
    "/:id",
    validate({
      body: updateSupplierRequestSchema,
    }),
    authenticate,
    requirePermission("inventory.write"),
    asyncHandler(async (req, res) => {
      const { id } = req.params;
      const { logoFile, ...updateData } = req.body;

      if (logoFile && logoFile.length > 0) {
        updateData.logo = await uploadLogo(logoFile);
      }

      const supplier = await prisma.inventorySupplier.update({
        where: { id },
        data: updateData,
      });
      res.json({ data: supplier });
    }),
  )
  .delete(
    "/:id",
    authenticate,
    requirePermission("inventory.delete"),
    asyncHandler(async (req, res) => {
      const { id } = req.params;

      const inventoryCount = await prisma.inventory.count({
        where: { supplierId: id },
      });

      if (inventoryCount > 0) {
        throw Boom.badRequest(
          `Cannot delete supplier: It is currently linked to ${inventoryCount} inventory item(s). Please reassign or delete the inventory items first.`,
        );
      }

      await prisma.inventorySupplier.update({
        where: { id },
        data: { deletedAt: new Date() },
      });

      res.status(204).send();
    }),
  );

export default router;
