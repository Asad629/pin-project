import { getTenant } from "@/lib/tenantContext";
import { validate } from "@/middleware/validate";
import { authenticate } from "@/middleware/withAuth";
import { asyncHandler } from "@/utils/asyncHandler";
import Boom from "@hapi/boom";
import {
  createProjectPinCategoryRequestSchema,
  updateProjectPinCategoryRequestSchema,
} from "@pin/contracts/projects";
import prisma from "@pin/database";
import { ProjectAction } from "@pin/database/generated/enums";
import express from "express";
import { assertProjectAccess } from "./services/access";
import { createProjectLog } from "./services/log";

async function ensureUniqueCategoryName(
  tx: Parameters<Parameters<typeof prisma.$transaction>[0]>[0],
  params: { projectId: string; name: string; excludeId?: string },
) {
  const existing = await tx.projectPinCategory.findFirst({
    where: {
      projectId: params.projectId,
      name: { equals: params.name, mode: "insensitive" },
      ...(params.excludeId ? { NOT: { id: params.excludeId } } : {}),
    },
  });
  if (existing) throw Boom.conflict("A category with this name already exists");
}

const router = express.Router({ mergeParams: true });

router.get(
  "/",
  authenticate,
  asyncHandler(async (req, res) => {
    const { projectId } = req.params;
    await assertProjectAccess(projectId, req.user!.id);

    const categories = await prisma.projectPinCategory.findMany({
      where: { projectId },
      orderBy: { name: "asc" },
    });

    res.json({ data: categories });
  }),
);

router.post(
  "/",
  authenticate,
  validate({
    body: createProjectPinCategoryRequestSchema,
  }),
  asyncHandler(async (req, res) => {
    const tenant = getTenant();
    const tenantId = tenant.id;
    const { projectId } = req.params as { projectId: string };
    const performedById = req.user!.id;

    await assertProjectAccess(projectId, performedById);

    const { name, color } = req.body;

    const result = await prisma.$transaction(async (tx) => {
      await ensureUniqueCategoryName(tx, { projectId, name });

      const category = await tx.projectPinCategory.create({
        data: { tenantId, name, color, projectId },
      });

      await createProjectLog(tx, {
        action: ProjectAction.ADDED_CATEGORY,
        projectId,
        tenantId,
        newValue: category.name,
        performedById,
      });

      return category;
    });

    res.status(201).json({ data: result });
  }),
);

router.put(
  "/:id",
  authenticate,
  validate({
    body: updateProjectPinCategoryRequestSchema,
  }),
  asyncHandler(async (req, res) => {
    const tenant = getTenant();
    const tenantId = tenant.id;
    const { id, projectId } = req.params as { id: string; projectId: string };
    const performedById = req.user!.id;

    await assertProjectAccess(projectId, performedById);

    const { name, color, pinIds } = req.body as {
      name: string;
      color: string;
      pinIds?: string[];
    };

    const result = await prisma.$transaction(async (tx) => {
      const existing = await tx.projectPinCategory.findFirst({
        where: { id, projectId },
      });

      if (!existing) throw Boom.notFound("Category not found");

      await ensureUniqueCategoryName(tx, { projectId, name, excludeId: id });

      if (pinIds && pinIds.length > 0) {
        const validPins = await tx.pin.findMany({
          where: { id: { in: pinIds }, projects: { some: { id: projectId } } },
          select: { id: true },
        });
        if (validPins.length !== pinIds.length) {
          throw Boom.badRequest(
            "All pins must belong to the project before being added to a category",
          );
        }
      }

      const updatedCategory = await tx.projectPinCategory.update({
        where: { id },
        data: {
          name,
          color,
          ...(pinIds !== undefined && {
            pins: { set: pinIds.map((pinId) => ({ id: pinId })) },
          }),
        },
      });

      await createProjectLog(tx, {
        action: ProjectAction.UPDATED_CATEGORY,
        projectId,
        tenantId,
        updatedFieldName: "Category",
        oldValue: existing.name,
        newValue: name,
        performedById,
      });

      return updatedCategory;
    });

    res.json({ data: result });
  }),
);

router.delete(
  "/:id",
  authenticate,
  asyncHandler(async (req, res) => {
    const { id, projectId } = req.params as { id: string; projectId: string };
    const performedById = req.user!.id;

    await assertProjectAccess(projectId, performedById);

    const tenant = getTenant();

    await prisma.$transaction(async (tx) => {
      const category = await tx.projectPinCategory.findFirst({
        where: { id },
        include: { pins: { select: { id: true } } },
      });

      if (!category) throw Boom.notFound("Category not found");

      if (category.pins.length > 0) {
        await tx.projectPinCategory.update({
          where: { id },
          data: { pins: { set: [] } },
        });
      }

      await tx.projectPinCategory.update({
        where: { id },
        data: { deletedAt: new Date() },
      });

      await createProjectLog(tx, {
        action: ProjectAction.REMOVED_CATEGORY,
        projectId,
        tenantId: tenant.id,
        oldValue: category.name,
        performedById,
      });
    });

    res.status(204).send();
  }),
);

export default router;
