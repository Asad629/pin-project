import type { RequestContext } from "@/middleware/withAuth";
import { mediaWithUploader, pinLogWithRelations } from "@/utils/commonIncludes";
import Boom from "@hapi/boom";
import prisma from "@pin/database";
import { buildVisibility } from "./pinFilterBuilder";

export const getPinDetails = async (pinId: string, ctx: RequestContext) => {
  const pin = await prisma.pin.findFirst({
    where: { id: pinId, deletedAt: null, ...buildVisibility(ctx) },
    include: {
      assignee: { include: { departments: true } },
      reportedBy: {
        include: { departments: true },
      },
      department: true,
      followers: {
        include: { departments: true },
      },
      equipment: {
        include: {
          equipmentType: true,
          location: true,
          departments: true,
          manufacturer: true,
        },
      },
      inventory: {
        include: {
          category: true,
          supplier: true,
          location: true,
        },
      },
      completion: {
        include: {
          completedBy: {
            include: { departments: true },
          },
          media: mediaWithUploader,
        },
      },
      location: true,
      media: mediaWithUploader,
      checklistItems: {
        include: {
          modifier: {
            include: { departments: true },
          },
        },
        orderBy: { position: "asc" },
      },
      formFields: {
        include: {
          value: true,
          modifier: {
            include: { departments: true },
          },
        },
        orderBy: { position: "asc" },
      },
      recurrence: true,
      pinGroup: { select: { id: true, title: true } },
      convertedToIncident: { select: { id: true, caseId: true, status: true } },
      projects: {
        select: {
          id: true,
          title: true,
          description: true,
          status: true,
          targetDate: true,
        },
      },
    },
  });

  if (!pin) {
    const exists = await prisma.pin.count({
      where: { id: pinId, deletedAt: null },
    });
    if (exists > 0) {
      throw Boom.forbidden("Insufficient access");
    }
    throw Boom.notFound("Pin not found");
  }

  return pin;
};

interface LogsPagination {
  limit: number;
  offset: number;
}

export const getPinLogs = async (
  pinId: string,
  pagination?: LogsPagination,
) => {
  return prisma.pinLog.findMany({
    where: { pinId },
    ...pinLogWithRelations,
    orderBy: { createdAt: "desc" },
    ...(pagination ? { take: pagination.limit, skip: pagination.offset } : {}),
  });
};

export const countPinLogs = async (pinId: string) => {
  return prisma.pinLog.count({ where: { pinId } });
};
