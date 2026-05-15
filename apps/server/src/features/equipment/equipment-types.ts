import { uploadSvg } from "@/features/media/media-utils";
import { validate } from "@/middleware/validate";
import { authenticate, requirePermission } from "@/middleware/withAuth";
import { asyncHandler } from "@/utils/asyncHandler";
import Boom from "@hapi/boom";
import {
  createEquipmentTypeRequestSchema,
  equipmentTypeListQuerySchema,
  updateEquipmentTypeRequestSchema,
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
        ? equipmentTypeListQuerySchema.parse(req.query)
        : { q: undefined, limit: undefined, offset: undefined };
      const where = q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" as const } },
              { description: { contains: q, mode: "insensitive" as const } },
            ],
          }
        : {};

      const equipmentTypes = await prisma.equipmentType.findMany({
        where,
        include: {
          _count: {
            select: { equipment: true },
          },
        },
        orderBy: { name: "asc" },
        ...(shouldPaginate ? { take: limit, skip: offset } : {}),
      });

      const typesWithCount = equipmentTypes.map(({ _count, ...type }) => ({
        ...type,
        equipmentCount: _count.equipment,
      }));

      if (!shouldPaginate) {
        res.json({ data: typesWithCount });
        return;
      }

      const totalCount = await prisma.equipmentType.count({ where });

      res.json({ data: typesWithCount, meta: { totalCount } });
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

      const equipmentType = await prisma.equipmentType.findFirst({
        where: { id },
        select: { id: true },
      });

      if (!equipmentType) {
        throw Boom.notFound("Equipment type not found");
      }

      const [equipment, totalCount] = await Promise.all([
        prisma.equipment.findMany({
          where: { equipmentTypeId: id },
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
          where: { equipmentTypeId: id },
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
      const equipmentType = await prisma.equipmentType.findFirst({
        where: { id },
      });

      if (!equipmentType) {
        throw Boom.notFound("Equipment type not found");
      }

      res.json({ data: equipmentType });
    }),
  )
  .post(
    "/",
    validate({
      body: createEquipmentTypeRequestSchema,
    }),
    authenticate,
    requirePermission("equipment.write"),
    asyncHandler(async (req, res) => {
      const { svgIcon, ...equipmentTypeData } = req.body;

      const existingType = await prisma.equipmentType.findFirst({
        where: {
          name: {
            equals: equipmentTypeData.name,
            mode: "insensitive",
          },
        },
      });

      if (existingType) {
        throw Boom.conflict("An equipment type with this name already exists");
      }

      if (svgIcon) {
        const iconUrl = await uploadSvg(svgIcon);
        if (iconUrl) {
          equipmentTypeData.icon = iconUrl;
        }
      }

      const equipmentType = await prisma.equipmentType.create({
        data: equipmentTypeData,
      });
      res.status(201).json({ data: equipmentType });
    }),
  )
  .put(
    "/:id",
    validate({
      body: updateEquipmentTypeRequestSchema,
    }),
    authenticate,
    requirePermission("equipment.write"),
    asyncHandler(async (req, res) => {
      const { id } = req.params;
      const { svgIcon, ...equipmentTypeData } = req.body;

      if (svgIcon) {
        const iconUrl = await uploadSvg(svgIcon);
        if (iconUrl) {
          equipmentTypeData.icon = iconUrl;
        }
      }

      const equipmentType = await prisma.equipmentType.update({
        where: { id },
        data: equipmentTypeData,
      });
      res.json({ data: equipmentType });
    }),
  )
  .delete(
    "/:id",
    authenticate,
    requirePermission("equipment.delete"),
    asyncHandler(async (req, res) => {
      const { id } = req.params;

      const equipmentCount = await prisma.equipment.count({
        where: { equipmentTypeId: id },
      });

      if (equipmentCount > 0) {
        throw Boom.badRequest(
          `Cannot delete equipment type. ${equipmentCount} equipment items are using it.`,
        );
      }

      await prisma.equipmentType.update({
        where: { id },
        data: { deletedAt: new Date() },
      });
      res.status(204).send();
    }),
  );

export default router;
