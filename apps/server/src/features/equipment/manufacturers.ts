import { uploadLogo } from "@/features/media/media-utils";
import { validate } from "@/middleware/validate";
import { authenticate, requirePermission } from "@/middleware/withAuth";
import { asyncHandler } from "@/utils/asyncHandler";
import Boom from "@hapi/boom";
import {
  createManufacturerRequestSchema,
  manufacturerListQuerySchema,
  updateManufacturerRequestSchema,
} from "@pin/contracts/equipment";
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
    requirePermission("equipment.read"),
    asyncHandler(async (req, res) => {
      const shouldPaginate = hasListControls(req.query);
      const { q, limit, offset } = shouldPaginate
        ? manufacturerListQuerySchema.parse(req.query)
        : { q: undefined, limit: undefined, offset: undefined };
      const where = q
        ? { name: { contains: q, mode: "insensitive" as const } }
        : {};

      const manufacturers = await prisma.manufacturer.findMany({
        where,
        include: {
          _count: {
            select: { equipment: true },
          },
        },
        orderBy: { name: "asc" },
        ...(shouldPaginate ? { take: limit, skip: offset } : {}),
      });

      const manufacturersWithCount = manufacturers.map(
        ({ _count, ...manufacturer }) => ({
          ...manufacturer,
          equipmentCount: _count.equipment,
        }),
      );

      if (!shouldPaginate) {
        res.json({ data: manufacturersWithCount });
        return;
      }

      const totalCount = await prisma.manufacturer.count({ where });

      res.json({ data: manufacturersWithCount, meta: { totalCount } });
    }),
  )
  .get(
    "/:id/equipment",
    authenticate,
    requirePermission("equipment.read"),
    asyncHandler(async (req, res) => {
      const { id } = req.params;
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;

      const manufacturer = await prisma.manufacturer.findFirst({
        where: { id },
        select: { id: true },
      });

      if (!manufacturer) {
        throw Boom.notFound("Manufacturer not found");
      }

      const [equipment, totalCount] = await Promise.all([
        prisma.equipment.findMany({
          where: { manufacturerId: id },
          include: {
            equipmentType: true,
            manufacturer: true,
            createdBy: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
              },
            },
            departments: true,
            location: true,
          },
          orderBy: { name: "asc" },
          take: limit,
          skip: offset,
        }),
        prisma.equipment.count({
          where: { manufacturerId: id },
        }),
      ]);

      res.json({ data: equipment, meta: { totalCount } });
    }),
  )
  .get(
    "/:id",
    authenticate,
    requirePermission("equipment.read"),
    asyncHandler(async (req, res) => {
      const { id } = req.params;
      const manufacturer = await prisma.manufacturer.findFirst({
        where: { id },
      });

      if (!manufacturer) {
        throw Boom.notFound("Manufacturer not found");
      }

      res.json({ data: manufacturer });
    }),
  )
  .post(
    "/",
    validate({
      body: createManufacturerRequestSchema,
    }),
    authenticate,
    requirePermission("equipment.write"),
    asyncHandler(async (req, res) => {
      const { logoFile, ...createData } = req.body;

      const existingManufacturer = await prisma.manufacturer.findFirst({
        where: {
          name: {
            equals: createData.name,
            mode: "insensitive",
          },
        },
      });

      if (existingManufacturer) {
        throw Boom.conflict("A manufacturer with this name already exists");
      }

      if (logoFile && logoFile.length > 0) {
        createData.logo = await uploadLogo(logoFile);
      }

      const manufacturer = await prisma.manufacturer.create({
        data: createData,
      });
      res.status(201).json({ data: manufacturer });
    }),
  )
  .put(
    "/:id",
    validate({
      body: updateManufacturerRequestSchema,
    }),
    authenticate,
    requirePermission("equipment.write"),
    asyncHandler(async (req, res) => {
      const { id } = req.params;
      const { logoFile, ...updateData } = req.body;

      if (logoFile && logoFile.length > 0) {
        updateData.logo = await uploadLogo(logoFile);
      }

      const manufacturer = await prisma.manufacturer.update({
        where: { id },
        data: updateData,
      });
      res.json({ data: manufacturer });
    }),
  )
  .delete(
    "/:id",
    authenticate,
    requirePermission("equipment.delete"),
    asyncHandler(async (req, res) => {
      const { id } = req.params;

      const equipmentCount = await prisma.equipment.count({
        where: { manufacturerId: id },
      });

      if (equipmentCount > 0) {
        throw Boom.badRequest(
          `Cannot delete manufacturer. ${equipmentCount} equipment items are using it.`,
        );
      }

      await prisma.manufacturer.update({
        where: { id },
        data: { deletedAt: new Date() },
      });
      res.status(204).send();
    }),
  );

export default router;
