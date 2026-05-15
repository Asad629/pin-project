import { getTenant } from "@/lib/tenantContext";
import { validate } from "@/middleware/validate";
import { authenticate } from "@/middleware/withAuth";
import { asyncHandler } from "@/utils/asyncHandler";
import { assertTenantRecordsExist } from "@/utils/security";
import Boom from "@hapi/boom";
import { paginationRequestSchema } from "@pin/contracts/common";
import {
  createProjectRequestSchema,
  projectListQuerySchema,
  projectSearchQuerySchema,
  updateProjectRequestSchema,
} from "@pin/contracts/projects";
import prisma from "@pin/database";
import {
  Prisma,
  ProjectAction,
  ProjectStatus,
} from "@pin/database/generated/client";
import express from "express";
import {
  assertProjectAccess,
  buildProjectMembershipWhere,
} from "./services/access";
import { createProjectLog } from "./services/log";

const router = express.Router();

const projectListInclude = {
  createdBy: true,
  followers: { select: { id: true } },
  projectPinCategories: true,
  pins: {
    where: { deletedAt: null },
    select: { id: true, status: true },
  },
} satisfies Prisma.ProjectInclude;

function shapeProject(
  project: Prisma.ProjectGetPayload<{ include: typeof projectListInclude }>,
) {
  const activePins = project.pins.filter((p) => p.status !== "CANCELLED");
  return {
    ...project,
    pins: undefined,
    totalPins: activePins.length,
    totalCompletePins: activePins.filter((p) => p.status === "COMPLETE").length,
    totalCategories: project.projectPinCategories.length,
    projectPinCategories: undefined,
  };
}

router.get(
  "/",
  authenticate,
  asyncHandler(async (req, res) => {
    const user = req.user!;
    const filters = projectListQuerySchema.parse(req.query);
    const status = filters.status ?? ProjectStatus.ACTIVE;

    const membershipWhere: Prisma.ProjectWhereInput = {
      deletedAt: null,
      ...buildProjectMembershipWhere(user.id),
    };

    const [projects, totalCount, totalActive, totalCompleted] =
      await prisma.$transaction([
        prisma.project.findMany({
          where: { ...membershipWhere, status },
          include: projectListInclude,
          orderBy: { createdAt: "desc" },
          take: filters.limit,
          skip: filters.offset,
        }),
        prisma.project.count({ where: { ...membershipWhere, status } }),
        prisma.project.count({
          where: { ...membershipWhere, status: "ACTIVE" },
        }),
        prisma.project.count({
          where: { ...membershipWhere, status: "COMPLETED" },
        }),
      ]);

    res.json({
      data: projects.map(shapeProject),
      meta: { totalCount, totalActive, totalCompleted },
    });
  }),
);

router.get(
  "/search",
  authenticate,
  asyncHandler(async (req, res) => {
    const user = req.user!;
    const filters = projectSearchQuerySchema.parse(req.query);

    const membershipWhere: Prisma.ProjectWhereInput = {
      deletedAt: null,
      ...buildProjectMembershipWhere(user.id),
    };

    const searchWhere: Prisma.ProjectWhereInput = filters.q
      ? {
          OR: [
            { title: { contains: filters.q, mode: "insensitive" } },
            { description: { contains: filters.q, mode: "insensitive" } },
          ],
        }
      : {};

    const where: Prisma.ProjectWhereInput = {
      ...membershipWhere,
      ...(filters.status ? { status: filters.status } : {}),
      ...searchWhere,
    };

    const [projects, totalCount] = await prisma.$transaction([
      prisma.project.findMany({
        where,
        include: projectListInclude,
        orderBy: { createdAt: "desc" },
        take: filters.limit,
        skip: filters.offset,
      }),
      prisma.project.count({ where }),
    ]);

    res.json({
      data: projects.map(shapeProject),
      meta: { totalCount },
    });
  }),
);

router.get(
  "/:id/logs",
  authenticate,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    await assertProjectAccess(id, req.user!.id);

    const filters = paginationRequestSchema.parse(req.query);
    const [logs, totalCount] = await prisma.$transaction([
      prisma.projectLog.findMany({
        where: { projectId: id },
        include: { performedBy: true },
        orderBy: { createdAt: "asc" },
        take: filters.limit,
        skip: filters.offset,
      }),
      prisma.projectLog.count({ where: { projectId: id } }),
    ]);
    res.json({ data: logs, meta: { totalCount } });
  }),
);

router.get(
  "/:id",
  authenticate,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const user = req.user!;
    await assertProjectAccess(id, user.id);

    const project = await prisma.project.findFirst({
      where: { id, deletedAt: null },
      include: {
        projectPinCategories: true,
        pins: {
          where: { deletedAt: null },
          select: { id: true, status: true },
        },
      },
    });

    if (!project) throw Boom.notFound("Project not found");

    const activePins = project.pins.filter((p) => p.status !== "CANCELLED");

    res.json({
      data: {
        ...project,
        pins: undefined,
        totalPins: activePins.length,
        totalCompletePins: activePins.filter((p) => p.status === "COMPLETE")
          .length,
        totalCategories: project.projectPinCategories.length,
        projectPinCategories: undefined,
      },
    });
  }),
);

router.post(
  "/",
  authenticate,
  validate({
    body: createProjectRequestSchema,
  }),
  asyncHandler(async (req, res) => {
    const tenant = getTenant();
    const createdById = req.user!.id;
    const { followerIds = [], categories = [], ...projectFields } = req.body;

    const allFollowerIds = Array.from(new Set([createdById, ...followerIds]));
    await assertTenantRecordsExist("user", allFollowerIds, "followers", {
      deletedAt: null,
    });

    const project = await prisma.$transaction(async (tx) => {
      const newProject = await tx.project.create({
        data: {
          ...projectFields,
          createdById,
          followers: { connect: allFollowerIds.map((id) => ({ id })) },
        },
      });

      if (categories.length > 0) {
        await tx.projectPinCategory.createMany({
          data: categories.map((c: { name: string; color: string }) => ({
            tenantId: tenant.id,
            projectId: newProject.id,
            name: c.name,
            color: c.color,
          })),
        });
      }

      await createProjectLog(tx, {
        action: ProjectAction.CREATED,
        projectId: newProject.id,
        tenantId: tenant.id,
        performedById: createdById,
      });

      return newProject;
    });

    res.status(201).json({ data: project });
  }),
);

router.put(
  "/:id",
  authenticate,
  validate({
    body: updateProjectRequestSchema,
  }),
  asyncHandler(async (req, res) => {
    const tenant = getTenant();
    const { id } = req.params;
    const performedById = req.user!.id;
    const { status } = req.body;

    await assertProjectAccess(id, performedById);

    const existing = await prisma.project.findFirst({
      where: { id, deletedAt: null },
    });

    if (!existing) throw Boom.notFound("Project not found");

    const updated = await prisma.$transaction(async (tx) => {
      const updatedProject = await tx.project.update({
        where: { id },
        data: { ...req.body, updatedById: performedById },
      });

      await createProjectLog(tx, {
        action:
          existing.status !== status
            ? status === "ACTIVE"
              ? ProjectAction.REOPEN
              : ProjectAction.COMPLETE
            : ProjectAction.EDITED,
        projectId: id,
        tenantId: tenant.id,
        performedById,
      });

      return updatedProject;
    });

    res.json({ data: updated });
  }),
);

router.delete(
  "/:id",
  authenticate,
  asyncHandler(async (req, res) => {
    const tenant = getTenant();
    const { id } = req.params;
    const performedById = req.user!.id;

    await assertProjectAccess(id, performedById);

    const project = await prisma.project.findFirst({
      where: { id, deletedAt: null },
    });

    if (!project) throw Boom.notFound("Project not found");

    await prisma.$transaction(async (tx) => {
      await tx.project.update({
        where: { id },
        data: { deletedAt: new Date() },
      });

      await createProjectLog(tx, {
        action: ProjectAction.DELETED,
        projectId: id,
        tenantId: tenant.id,
        performedById,
      });
    });

    res.status(204).send();
  }),
);

export default router;
