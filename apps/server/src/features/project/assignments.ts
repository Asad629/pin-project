import { getTenant } from "@/lib/tenantContext";
import { validate } from "@/middleware/validate";
import { authenticate, type RequestContext } from "@/middleware/withAuth";
import { asyncHandler } from "@/utils/asyncHandler";
import { userWithDepartments } from "@/utils/commonIncludes";
import { getFullName } from "@/utils/name";
import { assertTenantRecordsExist } from "@/utils/security";
import Boom from "@hapi/boom";
import {
  addProjectPinsRequestSchema,
  projectPinSearchQuerySchema,
  removeProjectPinsRequestSchema,
  updateProjectFollowersRequestSchema,
} from "@pin/contracts/projects";
import prisma from "@pin/database";
import { Prisma } from "@pin/database/generated/client";
import { ProjectAction } from "@pin/database/generated/enums";
import express from "express";
import { buildVisibility } from "../pins/services/pinFilterBuilder";
import { assertProjectAccess } from "./services/access";
import { createProjectLog } from "./services/log";

const router = express.Router({ mergeParams: true });

async function assertPinsAccessible(pinIds: string[], ctx: RequestContext) {
  const uniqueIds = [...new Set(pinIds)];
  if (uniqueIds.length === 0) return;

  const count = await prisma.pin.count({
    where: {
      id: { in: uniqueIds },
      deletedAt: null,
      ...buildVisibility(ctx),
    },
  });

  if (count !== uniqueIds.length) {
    throw Boom.forbidden("One or more pins are not accessible");
  }
}

router.get(
  "/followers",
  authenticate,
  asyncHandler(async (req, res) => {
    const { projectId } = req.params as { projectId: string };
    await assertProjectAccess(projectId, req.user!.id);

    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: {
        followers: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            profilePicture: true,
            departments: true,
          },
        },
      },
    });

    res.json({ data: project?.followers ?? [] });
  }),
);

router.put(
  "/followers",
  authenticate,
  validate({
    body: updateProjectFollowersRequestSchema,
  }),
  asyncHandler(async (req, res) => {
    const tenant = getTenant();
    const { projectId } = req.params as { projectId: string };
    const performedById = req.user!.id;
    const { followerIds } = req.body as { followerIds: string[] };

    await assertProjectAccess(projectId, performedById);
    await assertTenantRecordsExist("user", followerIds, "followers", {
      deletedAt: null,
    });

    if (followerIds.length === 0) {
      throw Boom.badRequest(
        "A project must have at least one follower. Add someone else before removing the last follower.",
      );
    }

    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: {
        followers: { select: { id: true, firstName: true, lastName: true } },
      },
    });

    if (!project) throw Boom.notFound("Project not found");

    // Defensive: never allow this endpoint to remove the editing user.
    // Prevents accidental self-lockout when the client submits a stale or
    // race-y follower list. Users who want to leave use a separate flow.
    const safeFollowerIds = Array.from(
      new Set([performedById, ...followerIds]),
    );

    const previousFollowerIds = new Set(project.followers.map((f) => f.id));
    const nextFollowerIds = new Set(safeFollowerIds);
    const addedIds = safeFollowerIds.filter(
      (id) => !previousFollowerIds.has(id),
    );
    const removedIds = [...previousFollowerIds].filter(
      (id) => !nextFollowerIds.has(id),
    );

    if (addedIds.length === 0 && removedIds.length === 0) {
      return res.status(204).send();
    }

    await prisma.$transaction(async (tx) => {
      await tx.project.update({
        where: { id: projectId },
        data: { followers: { set: safeFollowerIds.map((id) => ({ id })) } },
      });

      const changedUserIds = [...addedIds, ...removedIds];
      const changedUsers =
        changedUserIds.length > 0
          ? await tx.user.findMany({
              where: { id: { in: changedUserIds } },
              select: { id: true, firstName: true, lastName: true },
            })
          : [];

      const nameById = new Map(
        changedUsers.map((user) => [user.id, getFullName(user) || user.id]),
      );

      const logEntries = [
        ...addedIds.map((id) => ({
          action: ProjectAction.FOLLOWERS_ADDED,
          newValue: nameById.get(id) ?? id,
        })),
        ...removedIds.map((id) => ({
          action: ProjectAction.FOLLOWERS_REMOVED,
          oldValue: nameById.get(id) ?? id,
        })),
      ];

      await Promise.all(
        logEntries.map((entry) =>
          createProjectLog(tx, {
            action: entry.action,
            projectId,
            tenantId: tenant.id,
            performedById,
            oldValue: "oldValue" in entry ? entry.oldValue : undefined,
            newValue: "newValue" in entry ? entry.newValue : undefined,
          }),
        ),
      );
    });

    res.status(204).send();
  }),
);

router.get(
  "/available-pins",
  authenticate,
  asyncHandler(async (req, res) => {
    const { projectId } = req.params as { projectId: string };
    await assertProjectAccess(projectId, req.user!.id);

    const { q, query, limit, offset } = projectPinSearchQuerySchema.parse(
      req.query,
    );
    const search = q ?? query;

    const where: Prisma.PinWhereInput = {
      deletedAt: null,
      recurrenceId: null,
      projects: { none: { id: projectId } },
      status: { notIn: ["COMPLETE", "CANCELLED"] },
      ...(search
        ? {
            title: {
              contains: search,
              mode: "insensitive" as Prisma.QueryMode,
            },
          }
        : {}),
    };

    const [pins, totalCount] = await Promise.all([
      prisma.pin.findMany({
        where,
        orderBy: { createdAt: "desc" },
        take: limit,
        skip: offset,
        select: {
          id: true,
          title: true,
          createdAt: true,
          status: true,
          location: { select: { name: true } },
          levelId: true,
        },
      }),
      prisma.pin.count({ where }),
    ]);

    res.json({ data: pins, meta: { totalCount } });
  }),
);

router.get(
  "/search-pins",
  authenticate,
  asyncHandler(async (req, res) => {
    const { projectId } = req.params as { projectId: string };
    await assertProjectAccess(projectId, req.user!.id);
    const { query, limit, offset } = projectPinSearchQuerySchema.parse(
      req.query,
    );
    const search = query;

    const where: Prisma.PinWhereInput = {
      recurrenceId: null,
      projects: { some: { id: projectId } },
      ...(search
        ? {
            title: {
              contains: search,
              mode: "insensitive" as Prisma.QueryMode,
            },
          }
        : {}),
    };

    const [pins, totalCount] = await Promise.all([
      prisma.pin.findMany({
        where,
        orderBy: { createdAt: "desc" },
        take: limit,
        skip: offset,
        select: {
          id: true,
          title: true,
          createdAt: true,
          location: { select: { name: true } },
          projectCategories: {
            where: { projectId },
            select: { id: true },
          },
          levelId: true,
        },
      }),
      prisma.pin.count({ where }),
    ]);

    const mapped = pins.map((pin) => ({
      ...pin,
      projectCategoriesIds: pin.projectCategories.map((pc) => pc.id),
    }));

    res.json({ data: mapped, meta: { totalCount } });
  }),
);

router.get(
  "/pins",
  authenticate,
  asyncHandler(async (req, res) => {
    const { projectId } = req.params as { projectId: string };
    await assertProjectAccess(projectId, req.user!.id);
    const limit = parseInt(req.query.limit as string) || 20;
    const offset = parseInt(req.query.offset as string) || 0;

    const pins = await prisma.pin.findMany({
      where: {
        deletedAt: null,
        projects: { some: { id: projectId } },
      },
      include: {
        reportedBy: userWithDepartments,
        assignee: userWithDepartments,
        department: true,
        location: true,
        projectCategories: {
          where: { projectId },
        },
        equipment: {
          include: { equipmentType: true, manufacturer: true },
        },
        completion: {
          include: { completedBy: { include: { departments: true } } },
        },
        recurrence: true,
      },
      take: limit,
      skip: offset,
    });

    const totalCount = await prisma.pin.count({
      where: {
        deletedAt: null,
        projects: { some: { id: projectId } },
      },
    });

    res.json({ data: pins, meta: { totalCount } });
  }),
);

router.get(
  "/pins-grouped",
  authenticate,
  asyncHandler(async (req, res) => {
    const { projectId } = req.params as { projectId: string };
    await assertProjectAccess(projectId, req.user!.id);

    const [categories, pins] = await Promise.all([
      prisma.projectPinCategory.findMany({
        where: { projectId },
        orderBy: { createdAt: "asc" },
      }),
      prisma.pin.findMany({
        where: {
          deletedAt: null,
          projects: { some: { id: projectId } },
        },
        include: {
          reportedBy: userWithDepartments,
          assignee: userWithDepartments,
          department: true,
          location: true,
          projectCategories: {
            where: { projectId },
          },
          equipment: {
            include: { equipmentType: true, manufacturer: true },
          },
          completion: {
            include: { completedBy: { include: { departments: true } } },
          },
          recurrence: true,
        },
      }),
    ]);

    const categoryMap: Record<string, any> = {};
    categories.forEach((cat) => {
      categoryMap[cat.id] = { ...cat, pins: [] };
    });

    const otherCategory = {
      id: "uncategorized",
      name: "Uncategorized",
      color: "#9E9E9E",
      pins: [] as any[],
    };

    pins.forEach((pin) => {
      if (pin.projectCategories.length === 0) {
        otherCategory.pins.push(pin);
      } else {
        pin.projectCategories.forEach((cat) => {
          if (categoryMap[cat.id]) {
            categoryMap[cat.id].pins.push(pin);
          }
        });
      }
    });

    const data = Object.values(categoryMap);
    if (otherCategory.pins.length > 0) data.push(otherCategory);

    res.json({ data });
  }),
);

router.post(
  "/pins",
  authenticate,
  validate({
    body: addProjectPinsRequestSchema,
  }),
  asyncHandler(async (req, res) => {
    const tenant = getTenant();
    const { projectId } = req.params;
    const { pinIds } = req.body;
    const performedById = req.user!.id;

    await assertProjectAccess(projectId, performedById);
    await assertPinsAccessible(pinIds, req.ctx!);

    const recurringCount = await prisma.pin.count({
      where: { id: { in: pinIds }, recurrenceId: { not: null } },
    });
    if (recurringCount > 0) {
      throw Boom.badRequest("Recurring pins cannot be added to projects");
    }

    const project = await prisma.project.findFirst({
      where: { id: projectId, deletedAt: null },
      include: {
        pins: { where: { id: { in: pinIds } }, select: { id: true } },
      },
    });

    if (!project) throw Boom.notFound("Project not found");

    const existingIds = new Set(project.pins.map((p) => p.id));
    const newPinIds = pinIds.filter((id: string) => !existingIds.has(id));

    if (newPinIds.length === 0) {
      return res
        .status(200)
        .json({ data: { message: "All pins are already attached" } });
    }

    await prisma.$transaction(async (tx) => {
      const pins = await tx.pin.findMany({
        where: { id: { in: newPinIds } },
        include: { projects: { select: { id: true } } },
      });

      const pinsInOtherProjects = pins.filter((p) =>
        p.projects.some((proj) => proj.id !== projectId),
      );
      for (const pin of pinsInOtherProjects) {
        for (const proj of pin.projects) {
          if (proj.id !== projectId) {
            await tx.project.update({
              where: { id: proj.id },
              data: { pins: { disconnect: { id: pin.id } } },
            });
          }
        }
      }

      await tx.project.update({
        where: { id: projectId },
        data: {
          pins: { connect: pins.map((p) => ({ id: p.id })) },
        },
      });

      await Promise.all(
        pins.map((pin) =>
          createProjectLog(tx, {
            action: ProjectAction.ADDED_PIN,
            projectId,
            tenantId: tenant.id,
            performedById,
            newValue: pin.title ?? pin.id,
          }),
        ),
      );
    });

    res.status(201).json({ data: { addedCount: newPinIds.length } });
  }),
);

router.delete(
  "/pins",
  authenticate,
  validate({
    body: removeProjectPinsRequestSchema,
  }),
  asyncHandler(async (req, res) => {
    const tenant = getTenant();
    const { projectId } = req.params;
    const { pinIds } = req.body;
    const performedById = req.user!.id;

    await assertProjectAccess(projectId, performedById);
    await assertPinsAccessible(pinIds, req.ctx!);

    const project = await prisma.project.findFirst({
      where: { id: projectId, deletedAt: null },
    });

    if (!project) throw Boom.notFound("Project not found");

    const pins = await prisma.pin.findMany({
      where: { id: { in: pinIds }, projects: { some: { id: projectId } } },
    });

    if (pins.length === 0) {
      throw Boom.notFound("No matching pins found in project");
    }

    await prisma.$transaction(async (tx) => {
      const projectCategories = await tx.projectPinCategory.findMany({
        where: { projectId },
        select: { id: true },
      });

      if (projectCategories.length > 0) {
        for (const pin of pins) {
          await tx.pin.update({
            where: { id: pin.id },
            data: {
              projectCategories: {
                disconnect: projectCategories.map((c) => ({ id: c.id })),
              },
            },
          });
        }
      }

      await tx.project.update({
        where: { id: projectId },
        data: {
          pins: { disconnect: pins.map((p) => ({ id: p.id })) },
        },
      });

      await Promise.all(
        pins.map((pin) =>
          createProjectLog(tx, {
            action: ProjectAction.REMOVED_PIN,
            projectId,
            tenantId: tenant.id,
            performedById,
            oldValue: pin.title ?? pin.id,
          }),
        ),
      );
    });

    res.status(204).send();
  }),
);

export default router;
