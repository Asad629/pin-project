import {
  getOrCreateIncidentChannel,
  softDeleteIncidentChannel,
  syncIncidentChat,
} from "@/features/chat/streamClient";
import { getLocationById } from "@/features/locations/utils/locationUtils";
import { sendIncidentNotification } from "@/features/notifications/service";
import { generateCaseId } from "@/features/pins/services/caseIdGenerator";
import { getTenantId } from "@/lib/tenantContext";
import { log } from "@/middleware/logger";
import type IUserToken from "@/types/IUserToken";
import {
  incidentDetailInclude,
  incidentListInclude,
  incidentLogWithRelations,
  mediaWithUploader,
  userWithDepartments,
} from "@/utils/commonIncludes";
import { getFullName, getPerformerName } from "@/utils/name";
import Boom from "@hapi/boom";
import prisma from "@pin/database";
import type { IncidentStatus } from "@pin/database/generated/client";
import { NotificationType } from "@pin/database/generated/client";
import {
  STATUS_ORDER,
  STATUS_TIMESTAMP_MAP,
} from "../constants/incidentConstants";
import {
  IncidentLogAction,
  incidentLogService,
} from "../logs/IncidentLogService";
import { sendIncidentLogChatMessage } from "../logs/sendIncidentLogChatMessage";

export const create = async (data: any) => {
  const {
    mediaIds,
    followerIds,
    assigneeId,
    mappedinLocationId,
    ...incidentData
  } = data;

  let locationId = null;

  if (mappedinLocationId) {
    const existingLocation = await getLocationById(mappedinLocationId);
    if (!existingLocation) {
      throw Boom.notFound(
        `Location with mappedinLocationId '${mappedinLocationId}' does not exist`,
      );
    }
    locationId = existingLocation.id;
  }

  const caseId = await generateCaseId();

  if (incidentData.timeOfCall) {
    incidentData.timeOfCall = new Date(incidentData.timeOfCall);
  }

  const incident = await prisma.incident.create({
    data: {
      ...incidentData,
      locationId,
      caseId,
      assigneeId: assigneeId || undefined,
      media:
        mediaIds && mediaIds.length > 0
          ? { connect: mediaIds.map((id: string) => ({ id })) }
          : undefined,
      followers: (() => {
        const autoFollowerIds = [incidentData.reportedById, assigneeId].filter(
          Boolean,
        ) as string[];
        const allFollowerIds =
          followerIds && followerIds.length > 0
            ? [...new Set([...followerIds, ...autoFollowerIds])]
            : autoFollowerIds;
        return allFollowerIds.length > 0
          ? { connect: allFollowerIds.map((id: string) => ({ id })) }
          : undefined;
      })(),
    },
    include: incidentListInclude,
  });

  await incidentLogService.logAction({
    incidentId: incident.id,
    action: IncidentLogAction.CREATED,
    performedById: incidentData.reportedById ?? null,
    isSystemAction: !incidentData.reportedById,
  });

  const incidentAccessUsers = await prisma.user.findMany({
    where: {
      role: { permissions: { array_contains: ["incidents.read"] } },
      deletedAt: null,
    },
    select: { id: true },
  });
  const incidentMemberIds = [
    ...new Set([
      incidentData.reportedById,
      assigneeId,
      ...(followerIds || []),
      ...incidentAccessUsers.map((u) => u.id),
    ]),
  ].filter(Boolean);
  await getOrCreateIncidentChannel({
    incidentId: incident.id,
    creatorId: incidentData.reportedById,
    memberIds: incidentMemberIds,
    incidentTitle: incident.title,
  }).catch((error) => {
    log.error({ err: error }, "Error creating incident chat channel");
  });

  sendIncidentLogChatMessage({
    incidentId: incident.id,
    action: IncidentLogAction.CREATED,
    performerId: incidentData.reportedById,
    performerName: incident.reportedBy
      ? getFullName(incident.reportedBy)
      : "Unknown",
    isSystemAction: false,
  });

  const createdExcludeIds = [incidentData.reportedById, assigneeId].filter(
    Boolean,
  ) as string[];

  sendIncidentNotification(NotificationType.INCIDENT_CREATED, {
    incidentId: incident.id,
    actionByUser: incident.reportedBy ?? undefined,
    excludeIds: createdExcludeIds,
  }).catch((error) => {
    log.error({ err: error }, "Error sending incident created notification");
  });

  if (assigneeId && assigneeId !== incidentData.reportedById) {
    sendIncidentNotification(NotificationType.INCIDENT_ASSIGNED, {
      incidentId: incident.id,
      actionByUser: incident.reportedBy ?? undefined,
      recipientIds: [assigneeId],
      excludeIds: [],
    }).catch((error) => {
      log.error({ err: error }, "Error sending incident assigned notification");
    });
  }

  return incident;
};

export const getIncidentDetails = async (incidentId: string) => {
  const incident = await prisma.incident.findFirst({
    where: { id: incidentId, deletedAt: null },
    include: incidentDetailInclude,
  });

  if (!incident) {
    throw Boom.notFound("Incident not found");
  }

  return incident;
};

interface LogsPagination {
  limit: number;
  offset: number;
}

export const getIncidentLogs = async (
  incidentId: string,
  pagination?: LogsPagination,
) => {
  return prisma.incidentLog.findMany({
    where: { incidentId },
    ...incidentLogWithRelations,
    orderBy: { createdAt: "desc" },
    ...(pagination ? { take: pagination.limit, skip: pagination.offset } : {}),
  });
};

export const countIncidentLogs = async (incidentId: string) => {
  return prisma.incidentLog.count({ where: { incidentId } });
};

export const update = async (id: string, data: any, user: IUserToken) => {
  const { mappedinLocationId, ...updateData } = data;

  const existing = await prisma.incident.findFirst({
    where: { id, deletedAt: null },
  });

  if (!existing) {
    throw Boom.notFound("Incident not found");
  }

  let resolvedLocationId = updateData.locationId;
  if (mappedinLocationId) {
    const existingLocation = await getLocationById(mappedinLocationId);
    if (!existingLocation) {
      throw Boom.notFound(
        `Location with mappedinLocationId '${mappedinLocationId}' does not exist`,
      );
    }
    resolvedLocationId = existingLocation.id;
  }

  const incident = await prisma.incident.update({
    where: { id },
    data: {
      ...updateData,
      ...(resolvedLocationId !== undefined && {
        locationId: resolvedLocationId,
      }),
    },
    include: incidentListInclude,
  });

  const performerName = await getPerformerName(user.id);

  const changes: Array<{
    field: string;
    oldValue: string | null;
    newValue: string | null;
  }> = [];

  if (updateData.title && updateData.title !== existing.title) {
    changes.push({
      field: "title",
      oldValue: existing.title,
      newValue: updateData.title,
    });
  }

  if (
    updateData.description !== undefined &&
    updateData.description !== existing.description
  ) {
    changes.push({
      field: "description",
      oldValue: existing.description,
      newValue: updateData.description,
    });
  }

  if (changes.length > 0) {
    await incidentLogService.logAction({
      incidentId: id,
      action: IncidentLogAction.EDITED,
      performedById: user.id,
      isSystemAction: false,
      oldTitle: existing.title,
      newTitle: updateData.title || existing.title,
      oldDescription: existing.description,
      newDescription: updateData.description ?? existing.description,
      metadata: { changes },
    });

    sendIncidentLogChatMessage({
      incidentId: id,
      action: IncidentLogAction.EDITED,
      performerId: user.id,
      performerName,
      isSystemAction: false,
      oldTitle: existing.title,
      newTitle: updateData.title || existing.title,
      oldDescription: changes.some((c) => c.field === "description")
        ? (existing.description ?? undefined)
        : undefined,
      newDescription: changes.some((c) => c.field === "description")
        ? (updateData.description ?? existing.description ?? undefined)
        : undefined,
    });
  }

  if (
    resolvedLocationId !== undefined &&
    resolvedLocationId !== existing.locationId
  ) {
    const [oldLocation, newLocation] = await Promise.all([
      existing.locationId
        ? prisma.locations.findFirst({
            where: { id: existing.locationId },
            select: { name: true },
          })
        : null,
      resolvedLocationId
        ? prisma.locations.findFirst({
            where: { id: resolvedLocationId },
            select: { name: true },
          })
        : null,
    ]);

    await incidentLogService.logAction({
      incidentId: id,
      action: IncidentLogAction.LOCATION_UPDATED,
      performedById: user.id,
      isSystemAction: false,
      oldLocationId: existing.locationId,
      newLocationId: resolvedLocationId,
    });

    sendIncidentLogChatMessage({
      incidentId: id,
      action: IncidentLogAction.LOCATION_UPDATED,
      performerId: user.id,
      performerName,
      isSystemAction: false,
      oldLocationName: oldLocation?.name ?? undefined,
      newLocationName: newLocation?.name ?? undefined,
    });
  }

  if (
    updateData.equipmentId !== undefined &&
    updateData.equipmentId !== existing.equipmentId
  ) {
    if (updateData.equipmentId) {
      const equipment = await prisma.equipment.findFirst({
        where: { id: updateData.equipmentId },
        select: { id: true, name: true },
      });
      await incidentLogService.logAction({
        incidentId: id,
        action: IncidentLogAction.EQUIPMENT_LINKED,
        performedById: user.id,
        isSystemAction: false,
        metadata: {
          equipmentId: equipment?.id,
          equipmentName: equipment?.name,
        },
      });

      sendIncidentLogChatMessage({
        incidentId: id,
        action: IncidentLogAction.EQUIPMENT_LINKED,
        performerId: user.id,
        performerName,
        isSystemAction: false,
        equipmentName: equipment?.name ?? undefined,
      });
    } else if (existing.equipmentId) {
      const equipment = await prisma.equipment.findFirst({
        where: { id: existing.equipmentId },
        select: { id: true, name: true },
      });
      await incidentLogService.logAction({
        incidentId: id,
        action: IncidentLogAction.EQUIPMENT_REMOVED,
        performedById: user.id,
        isSystemAction: false,
        metadata: {
          equipmentId: equipment?.id,
          equipmentName: equipment?.name,
        },
      });

      sendIncidentLogChatMessage({
        incidentId: id,
        action: IncidentLogAction.EQUIPMENT_REMOVED,
        performerId: user.id,
        performerName,
        isSystemAction: false,
        equipmentName: equipment?.name ?? undefined,
      });
    }
  }

  if (
    updateData.assigneeId !== undefined &&
    updateData.assigneeId !== existing.assigneeId
  ) {
    await incidentLogService.logAction({
      incidentId: id,
      action: IncidentLogAction.ASSIGNEE_CHANGED,
      performedById: user.id,
      isSystemAction: false,
      metadata: {
        oldAssigneeId: existing.assigneeId,
        newAssigneeId: updateData.assigneeId,
      },
    });

    sendIncidentLogChatMessage({
      incidentId: id,
      action: IncidentLogAction.ASSIGNEE_CHANGED,
      performerId: user.id,
      performerName,
      isSystemAction: false,
    });

    if (existing.assigneeId && existing.assigneeId !== user.id) {
      sendIncidentNotification(NotificationType.INCIDENT_UNASSIGNED, {
        incidentId: id,
        actionByUser: incident.reportedBy ?? undefined,
        recipientIds: [existing.assigneeId],
        excludeIds: [],
      }).catch((error) => {
        log.error(
          { err: error },
          "Error sending incident unassigned notification",
        );
      });
    }

    if (updateData.assigneeId && updateData.assigneeId !== user.id) {
      sendIncidentNotification(NotificationType.INCIDENT_ASSIGNED, {
        incidentId: id,
        actionByUser: incident.reportedBy ?? undefined,
        recipientIds: [updateData.assigneeId],
        excludeIds: [],
      }).catch((error) => {
        log.error(
          { err: error },
          "Error sending incident assigned notification",
        );
      });
    }

    if (updateData.assigneeId) {
      const currentFollowers = await prisma.incident
        .findFirst({
          where: { id },
          select: { followers: { select: { id: true } } },
        })
        .then((i) => i?.followers.map((f) => f.id) || []);

      if (!currentFollowers.includes(updateData.assigneeId)) {
        await updateFollowers(
          id,
          [...currentFollowers, updateData.assigneeId],
          user.id,
        );
      }
    }
  }

  return incident;
};

export const changeStatus = async (
  id: string,
  newStatus: IncidentStatus,
  user: IUserToken,
) => {
  const userId = user.id;

  const existing = await prisma.incident.findFirst({
    where: { id, deletedAt: null },
  });

  if (!existing) {
    throw Boom.notFound("Incident not found");
  }

  const oldStatus = existing.status;
  if (oldStatus === newStatus) {
    throw Boom.badRequest("Incident already has this status");
  }

  const updateData: any = { status: newStatus };
  const newStatusIndex = STATUS_ORDER.indexOf(newStatus);
  const oldStatusIndex = STATUS_ORDER.indexOf(oldStatus);

  if (newStatusIndex > oldStatusIndex) {
    const timestampField = STATUS_TIMESTAMP_MAP[newStatus];
    if (timestampField) {
      updateData[timestampField] = new Date();
    }
  } else {
    for (let i = newStatusIndex + 1; i < STATUS_ORDER.length; i++) {
      const statusToReset = STATUS_ORDER[i];
      const fieldToReset = STATUS_TIMESTAMP_MAP[statusToReset];
      if (fieldToReset) {
        updateData[fieldToReset] = null;
      }
    }
  }

  const incident = await prisma.incident.update({
    where: { id },
    data: updateData,
    include: incidentListInclude,
  });

  await incidentLogService.logAction({
    incidentId: id,
    action: IncidentLogAction.STATUS_CHANGED,
    performedById: userId,
    isSystemAction: false,
    oldStatus: oldStatus,
    newStatus: newStatus,
  });

  const statusChangerName = await getPerformerName(userId);

  sendIncidentLogChatMessage({
    incidentId: id,
    action: IncidentLogAction.STATUS_CHANGED,
    performerId: userId,
    performerName: statusChangerName,
    isSystemAction: false,
    oldStatus,
    newStatus,
  });

  sendIncidentNotification(NotificationType.INCIDENT_STATUS_CHANGED, {
    incidentId: id,
    oldStatus,
    newStatus,
    excludeIds: [userId],
  }).catch((error) => {
    log.error({ err: error }, "Error sending incident status notification");
  });

  syncIncidentChat(id).catch((error) => {
    log.error({ err: error }, "Error syncing incident chat");
  });

  return incident;
};

export const closeIncident = async (
  incidentId: string,
  data: any,
  user: IUserToken,
) => {
  const existing = await prisma.incident.findFirst({
    where: { id: incidentId, deletedAt: null },
  });

  if (!existing) {
    throw Boom.notFound("Incident not found");
  }

  const result = await prisma.$transaction(async (tx) => {
    const updated = await tx.incident.update({
      where: { id: incidentId },
      data: {
        status: "CLOSED",
        cleared: new Date(),
      },
      include: incidentListInclude,
    });

    const completion = await tx.incidentCompletion.upsert({
      where: { incidentId },
      create: {
        tenantId: getTenantId(),
        incidentId,
        completedById: user.id,
        noteContent: data.noteContent,
        media: data.mediaIds?.length
          ? { connect: data.mediaIds.map((id: string) => ({ id })) }
          : undefined,
      },
      update: {
        completedById: user.id,
        completedAt: new Date(),
        noteContent: data.noteContent,
        media: data.mediaIds?.length
          ? { set: data.mediaIds.map((id: string) => ({ id })) }
          : undefined,
      },
      include: {
        completedBy: userWithDepartments,
        media: mediaWithUploader,
      },
    });

    return { incident: updated, completion };
  });

  if (data.followerIds) {
    await prisma.incident.update({
      where: { id: incidentId },
      data: {
        followers: { set: data.followerIds.map((id: string) => ({ id })) },
      },
    });
  }

  await incidentLogService.logAction({
    incidentId,
    action: IncidentLogAction.CLOSED,
    performedById: user.id,
    isSystemAction: false,
    metadata: {
      noteContent: data.noteContent,
    },
  });

  const closerName = result.completion.completedBy
    ? getFullName(result.completion.completedBy)
    : "Unknown";

  sendIncidentLogChatMessage({
    incidentId,
    action: IncidentLogAction.CLOSED,
    performerId: user.id,
    performerName: closerName,
    isSystemAction: false,
    noteContent: data.noteContent,
  });

  sendIncidentNotification(NotificationType.INCIDENT_CLOSED, {
    incidentId,
    excludeIds: [user.id],
  }).catch((error) => {
    log.error({ err: error }, "Error sending incident close notification");
  });

  syncIncidentChat(incidentId).catch((error) => {
    log.error({ err: error }, "Error syncing incident chat");
  });

  return result.incident;
};

export const updateFollowers = async (
  incidentId: string,
  followerIds: string[],
  userId: string,
) => {
  const existing = await prisma.incident.findFirst({
    where: { id: incidentId, deletedAt: null },
    include: { followers: { select: { id: true } } },
  });

  if (!existing) {
    throw Boom.notFound("Incident not found");
  }

  const existingFollowerIds = existing.followers.map((f) => f.id);
  const added = followerIds.filter((id) => !existingFollowerIds.includes(id));
  const removed = existingFollowerIds.filter((id) => !followerIds.includes(id));

  const incident = await prisma.incident.update({
    where: { id: incidentId },
    data: {
      followers: { set: followerIds.map((id) => ({ id })) },
    },
    include: incidentListInclude,
  });

  const actionByUser =
    added.length > 0 || removed.length > 0
      ? await prisma.user.findFirst({ where: { id: userId } })
      : null;
  const performerName = actionByUser ? getFullName(actionByUser) : "Unknown";

  if (added.length > 0) {
    const logId = await incidentLogService.logAction({
      incidentId,
      action: IncidentLogAction.FOLLOWERS_ADDED,
      performedById: userId,
      isSystemAction: false,
    });
    if (logId) {
      await prisma.incidentLogFollower.createMany({
        data: added.map((id) => ({
          tenantId: getTenantId(),
          incidentLogId: logId,
          userId: id,
        })),
      });
    }

    const addedUsers = await prisma.user.findMany({
      where: { id: { in: added } },
      select: { firstName: true, lastName: true },
    });
    sendIncidentLogChatMessage({
      incidentId,
      action: IncidentLogAction.FOLLOWERS_ADDED,
      performerId: userId,
      performerName,
      isSystemAction: false,
      followerNames: addedUsers.map((e) => getFullName(e)),
    });
  }

  if (removed.length > 0) {
    const logId = await incidentLogService.logAction({
      incidentId,
      action: IncidentLogAction.FOLLOWERS_REMOVED,
      performedById: userId,
      isSystemAction: false,
    });
    if (logId) {
      await prisma.incidentLogFollower.createMany({
        data: removed.map((id) => ({
          tenantId: getTenantId(),
          incidentLogId: logId,
          userId: id,
        })),
      });
    }

    const removedUsers = await prisma.user.findMany({
      where: { id: { in: removed } },
      select: { firstName: true, lastName: true },
    });
    sendIncidentLogChatMessage({
      incidentId,
      action: IncidentLogAction.FOLLOWERS_REMOVED,
      performerId: userId,
      performerName,
      isSystemAction: false,
      followerNames: removedUsers.map((e) => getFullName(e)),
    });
  }

  const followerIdsToNotify = added.filter((id) => id !== userId);
  if (followerIdsToNotify.length > 0) {
    sendIncidentNotification(NotificationType.FOLLOWER_ADDED, {
      incidentId,
      recipientIds: followerIdsToNotify,
      actionByUser: actionByUser ?? undefined,
    }).catch((error) => {
      log.error({ err: error }, "Error sending follower added notification");
    });
  }

  syncIncidentChat(incidentId).catch((error) => {
    log.error({ err: error }, "Error syncing incident chat");
  });

  return incident;
};

export const remove = async (id: string) => {
  const incident = await prisma.incident.findFirst({
    where: { id, deletedAt: null },
  });

  if (!incident) {
    throw Boom.notFound("Incident not found");
  }

  await prisma.incident.update({
    where: { id },
    data: { deletedAt: new Date() },
  });

  try {
    await softDeleteIncidentChannel(id);
  } catch (error) {
    log.error(
      { err: error },
      "Error soft deleting incident Stream Chat channel",
    );
  }

  return true;
};
