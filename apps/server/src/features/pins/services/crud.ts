import Boom from "@hapi/boom";
import type { PinStatus, User } from "@pin/database/generated/client";
import {
  NotificationType,
  ProjectAction,
  Source,
} from "@pin/database/generated/client";

import {
  getOrCreatePinChannel,
  restorePinChannel,
  softDeletePinChannel,
  syncPinChat,
} from "@/features/chat/streamClient";
import {
  enqueueExternalReporterEmail,
  formatExternalReporterTimestamp,
} from "@/features/external-emails";
import { getLocationById } from "@/features/locations/utils/locationUtils";
import { send } from "@/features/notifications/service";
import { CANCELLED, COMPLETE } from "@/features/pins/constants/pinConstants";
import {
  getLocationBasedFollowerIds,
  updateFollowers,
} from "@/features/pins/followers/utils";
import {
  PinLogAction,
  pinLogService,
} from "@/features/pins/logs/PinLogService";
import { sendPinLogChatMessage } from "@/features/pins/logs/sendPinLogChatMessage";
import { getTenant, getTenantId } from "@/lib/tenantContext";
import { log } from "@/middleware/logger";
import type IUserToken from "@/types/IUserToken";
import {
  mediaWithUploader,
  pinsWithFullRelations,
  userWithDepartments,
} from "@/utils/commonIncludes";
import { getFullName } from "@/utils/name";
import prisma from "@pin/database";

import { createProjectLog } from "@/features/project/services/log";
import {
  createFirstRecurringChild,
  createRecurrence,
  updateSeriesTemplate,
} from "@/features/series";
import { cleanCancellationText } from "@/features/series/types";

const EXTERNAL_STATUS_EMAIL_CONFIG: Record<
  string,
  { subject: string; heading: string; message: string }
> = {
  IN_PROGRESS: {
    subject: "Your request is being worked on",
    heading: "Request In Progress",
    message:
      "Good news — your request is now being worked on. We will notify you when it is completed.",
  },
  COMPLETE: {
    subject: "Your request has been completed",
    heading: "Request Completed",
    message:
      "Your request has been completed. If you have any further issues, please submit a new request.",
  },
  CANCELLED: {
    subject: "Your request has been cancelled",
    heading: "Request Cancelled",
    message:
      "Your request has been cancelled. If you believe this was done in error, please submit a new request.",
  },
  BLOCKED: {
    subject: "Your request is on hold",
    heading: "Request On Hold",
    message:
      "Your request is currently on hold. We will notify you when there is an update.",
  },
};

async function enqueueExternalStatusEmail(
  email: string,
  pinTitle: string,
  newStatus: string,
  locationName?: string,
) {
  const config = EXTERNAL_STATUS_EMAIL_CONFIG[newStatus];
  if (!config) return;

  await enqueueExternalReporterEmail({
    to: email,
    subject: config.subject,
    heading: config.heading,
    message: config.message,
    details: [
      { label: "Updated", value: formatExternalReporterTimestamp() },
      { label: "Title", value: pinTitle },
      ...(locationName ? [{ label: "Location", value: locationName }] : []),
    ],
    jobName: "status-update",
  });
}

export const remove = async (id: string) => {
  const pin = await prisma.pin.findFirst({
    where: { id },
  });

  if (!pin) {
    throw Boom.notFound("Pin not found");
  }

  await prisma.pin.update({
    where: { id },
    data: { deletedAt: new Date() },
  });

  try {
    await softDeletePinChannel(id);
  } catch (error) {
    log.error({ err: error }, "Error soft deleting pin Stream Chat channel");
  }

  return true;
};

export const bulkRemove = async (ids: string[]) => {
  const pins = await prisma.pin.findMany({
    where: { id: { in: ids }, deletedAt: null },
    select: { id: true, convertedFromPinAt: true },
  });

  const foundIds = new Set(pins.map((p) => p.id));
  const missingIds = ids.filter((id) => !foundIds.has(id));
  if (missingIds.length > 0) {
    throw Boom.notFound(`Pins not found: ${missingIds.join(", ")}`);
  }

  const convertedPins = pins.filter((p) => p.convertedFromPinAt);
  if (convertedPins.length > 0) {
    throw Boom.badRequest(
      "One or more pins have been converted to incidents and cannot be deleted",
    );
  }

  await prisma.pin.updateMany({
    where: { id: { in: ids } },
    data: { deletedAt: new Date() },
  });

  for (const id of ids) {
    try {
      await softDeletePinChannel(id);
    } catch (error) {
      log.error({ err: error }, "Error soft deleting pin Stream Chat channel");
    }
  }

  return { deletedCount: ids.length };
};

export const bulkRestore = async (ids: string[]) => {
  const pins = await prisma.pin.findMany({
    where: { id: { in: ids }, deletedAt: { not: null } },
    select: { id: true },
  });

  const foundIds = new Set(pins.map((p) => p.id));
  const missingIds = ids.filter((id) => !foundIds.has(id));
  if (missingIds.length > 0) {
    throw Boom.notFound(
      `Pins not found or not deleted: ${missingIds.join(", ")}`,
    );
  }

  await prisma.pin.updateMany({
    where: { id: { in: ids }, deletedAt: { not: null } },
    data: { deletedAt: null },
  });

  for (const id of ids) {
    try {
      await restorePinChannel(id);
    } catch (error) {
      log.error({ err: error }, "Error restoring pin Stream Chat channel");
    }
  }

  return { restoredCount: ids.length };
};

export const create = async (pin: any) => {
  const tenant = getTenant();
  const {
    mediaIds,
    checklistItems,
    mappedinLocationId,
    recurrenceConfig,
    followerIds,
    projectId,
    ...pinData
  } = pin;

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

  if (recurrenceConfig?.enabled) {
    const recurrence = await createRecurrence(
      {
        ...pinData,
        locationId: locationId ?? pinData.locationId,
        mappedinLocationId,
      },
      recurrenceConfig,
      mediaIds ?? [],
      checklistItems ?? [],
      followerIds,
    );

    const now = new Date();
    if (recurrence.nextOccurrence <= now) {
      const firstChild = await createFirstRecurringChild(
        recurrence,
        mediaIds ?? [],
        checklistItems ?? [],
        pinData.reportedById,
      );
      return firstChild;
    }

    return {
      type: "recurrence" as const,
      recurrenceId: recurrence.id,
      nextOccurrence: recurrence.nextOccurrence,
      frequency: recurrence.frequency,
      title: recurrence.title,
    };
  }

  const newPin = await prisma.pin.create({
    data: {
      ...pinData,
      locationId,
      media:
        mediaIds && mediaIds.length > 0
          ? { connect: mediaIds.map((id: string) => ({ id })) }
          : undefined,
      checklistItems:
        checklistItems && checklistItems.length > 0
          ? {
              create: checklistItems.map((text: string, index: number) => ({
                text,
                position: index,
                modifiedBy: pinData.reportedById ?? null,
                tenantId: tenant.id,
              })),
            }
          : undefined,
    },
    include: {
      assignee: { include: { departments: true } },
      reportedBy: {
        include: { departments: true },
      },
      department: true,
      equipment: true,
      inventory: true,
      projects: true,
      location: true,
      media: mediaWithUploader,
      checklistItems: { orderBy: { position: "asc" } },
    },
  });

  if (projectId) {
    await prisma.project.update({
      where: { id: projectId },
      data: { pins: { connect: { id: newPin.id } } },
    });

    await createProjectLog(prisma, {
      action: ProjectAction.ADDED_PIN,
      projectId: projectId,
      tenantId: getTenantId(),
      newValue: newPin.title,
      performedById: newPin?.reportedById,
    });
  }

  await pinLogService.logAction({
    pinId: newPin.id,
    action: PinLogAction.CREATED,
    performedById: newPin.reportedById,
    isSystemAction: newPin.source === "SYSTEM",
    assigneeIdAtTime: newPin.assigneeId,
  });

  const initialMembers = [newPin.reportedById, newPin.assigneeId].filter(
    Boolean,
  ) as string[];

  try {
    await getOrCreatePinChannel({
      pinId: newPin.id,
      creatorId: initialMembers.length ? initialMembers[0] : Source.SYSTEM,
      memberIds: initialMembers,
      pinTitle: newPin.title,
      departmentColor: newPin.department?.color || undefined,
      departmentIcon: newPin.department?.icon || undefined,
    });
    await syncPinChat(newPin.id);
  } catch (error) {
    log.error(
      { err: error, pinId: newPin.id },
      "Failed to create Stream Chat channel for pin",
    );
  }

  const creatorName = newPin.reportedBy
    ? getFullName(newPin.reportedBy)
    : "System";

  sendPinLogChatMessage({
    pinId: newPin.id,
    action: PinLogAction.CREATED,
    performerId: newPin.reportedById ?? "SYSTEM",
    performerName: creatorName,
    isSystemAction: newPin.source === "SYSTEM",
  });

  let followersToAdd =
    followerIds && followerIds.length > 0
      ? [...followerIds, newPin.reportedById, newPin.assigneeId].filter(Boolean)
      : [newPin.reportedById, newPin.assigneeId].filter(Boolean);

  let locationBasedFollowerIds: string[] = [];
  if (!newPin.inventoryId && newPin.locationId) {
    locationBasedFollowerIds = await getLocationBasedFollowerIds(
      newPin.locationId,
    );

    followersToAdd = Array.from(
      new Set([...followersToAdd, ...locationBasedFollowerIds]),
    );
  }

  if (newPin.reportedById) {
    const systemUser: IUserToken = {
      id: newPin.reportedById,
      tenantId: tenant.id,
      roleId: "system",
      scope: "ALL",
      permissions: [],
      type: "access",
    };

    await updateFollowers(newPin.id, followersToAdd, systemUser, true);
  } else if (followersToAdd.length > 0) {
    await prisma.pin.update({
      where: { id: newPin.id },
      data: {
        followers: {
          connect: followersToAdd.map((id: string) => ({ id })),
        },
      },
    });
  }

  const assignType = newPin.assigneeId
    ? "PIN_ASSIGNED_TO_INDIVIDUAL"
    : "PIN_ASSIGNED_TO_DEPARTMENT";
  send(assignType, {
    pinId: newPin.id,
    actionByUser: newPin.reportedBy,
    excludeIds: newPin.reportedById ? [newPin.reportedById] : [],
  });

  if (followerIds && followerIds.length > 0) {
    const customFollowerIds = followerIds.filter(
      (id: string) => id !== newPin.reportedById && id !== newPin.assigneeId,
    );

    if (customFollowerIds.length > 0) {
      send(NotificationType.FOLLOWER_ADDED, {
        pinId: newPin.id,
        recipientIds: customFollowerIds,
        actionByUser: newPin.reportedBy,
      });
    }
  }

  if (locationBasedFollowerIds.length > 0) {
    const locationFollowerRecipients = locationBasedFollowerIds.filter(
      (id) => id !== newPin.reportedById && id !== newPin.assigneeId,
    );

    if (locationFollowerRecipients.length > 0) {
      send(NotificationType.PIN_CREATED_AT_FOLLOWED_LOCATION, {
        pinId: newPin.id,
        recipientIds: locationFollowerRecipients,
        actionByUser: newPin.reportedBy,
      });
    }
  }

  return newPin;
};

const updatePin = async (id: string, data: any, user: IUserToken) => {
  const {
    mediaIds,
    recurrenceConfig,
    followers,
    locationId,
    mappedinLocationId,
    updateScope,
    ...pinData
  } = data;

  const isRestoring = pinData.deletedAt === null;
  const existingPin = await prisma.pin.findFirst({
    where: isRestoring ? { id, deletedAt: { not: null } } : { id },
    include: pinsWithFullRelations.include,
  });

  if (!existingPin) {
    throw Boom.notFound("Pin not found");
  }

  if (existingPin.convertedFromPinAt) {
    throw Boom.badRequest(
      "This pin has been converted to an incident and is now read-only",
    );
  }

  let resolvedLocationId = locationId;
  if (mappedinLocationId) {
    const existingLocation = await getLocationById(mappedinLocationId);

    if (!existingLocation) {
      throw Boom.notFound(
        `Location with mappedinLocationId '${mappedinLocationId}' does not exist`,
      );
    }

    resolvedLocationId = existingLocation.id;
  }

  const updatedPin = await prisma.pin.update({
    where: isRestoring ? { id, deletedAt: { not: null } } : { id },
    data: {
      ...pinData,
      locationId: resolvedLocationId ?? existingPin.locationId,
    },
    include: pinsWithFullRelations.include,
  });

  if (Array.isArray(mediaIds)) {
    await prisma.pin.update({
      where: { id },
      data: {
        media: { set: mediaIds.map((mediaId: string) => ({ id: mediaId })) },
      },
    });
  }

  if (Array.isArray(followers)) {
    await updateFollowers(id, followers, user);
  }

  if (
    recurrenceConfig &&
    !recurrenceConfig.enabled &&
    existingPin.recurrenceId
  ) {
    await prisma.pinRecurrence.update({
      where: { id: existingPin.recurrenceId },
      data: { active: false },
    });
  }

  const performer = await prisma.user.findFirst({
    where: { id: user.id },
    select: { firstName: true, lastName: true },
  });
  const performerName = performer ? getFullName(performer) : "Unknown";

  await pinLogService.autoLogChanges(
    id,
    existingPin,
    updatedPin,
    user.id,
    false,
    updateScope,
    performerName,
  );

  if (updateScope === "this_and_future" && existingPin.recurrenceId) {
    const TEMPLATE_FIELDS = [
      "title",
      "description",
      "assigneeId",
      "departmentId",
      "urgent",
      "isPrivate",
      "coordinates",
      "levelId",
      "mappedinLocationId",
      "equipmentId",
    ] as const;
    const templateData: Record<string, unknown> = {};
    for (const key of TEMPLATE_FIELDS) {
      if (key in pinData) {
        templateData[key] = pinData[key];
      }
    }
    if (Object.keys(templateData).length > 0) {
      try {
        await updateSeriesTemplate(existingPin.recurrenceId, templateData);
      } catch (error) {
        log.error({ err: error }, "Error propagating to series template");
      }
    }
  }

  if (isRestoring) {
    try {
      await restorePinChannel(id);
    } catch (chatSyncError) {
      log.error({ err: chatSyncError }, "Error restoring Stream Chat channel");
    }
  }

  try {
    await syncPinChat(id);
  } catch (chatSyncError) {
    log.error({ err: chatSyncError }, "Error syncing Stream Chat");
  }

  return updatedPin;
};

export const update = async (id: string, data: any, user: IUserToken) => {
  return updatePin(id, data, user);
};

export const changeStatus = async (
  pinId: string,
  data: {
    status: PinStatus;
    updateScope?: "this_instance" | "this_and_future";
  },
  user: IUserToken,
) => {
  const { status, updateScope } = data;

  const existingPin = await prisma.pin.findFirst({
    where: { id: pinId, deletedAt: null },
    include: pinsWithFullRelations.include,
  });

  if (!existingPin) {
    throw Boom.notFound("Pin not found");
  }

  if (existingPin.convertedFromPinAt) {
    throw Boom.badRequest(
      "This pin has been converted to an incident and is now read-only",
    );
  }

  const oldStatus = existingPin.status;
  if (oldStatus === status) {
    return existingPin;
  }

  const updateData: Record<string, unknown> = { status };

  if (oldStatus === COMPLETE && status !== COMPLETE) {
    await prisma.pinCompletion.deleteMany({ where: { pinId } });
  }

  if (oldStatus === CANCELLED && status !== CANCELLED) {
    updateData.description = cleanCancellationText(existingPin.description);
  }

  const updatedPin = await prisma.pin.update({
    where: { id: pinId },
    data: updateData,
    include: pinsWithFullRelations.include,
  });

  const actionByUser = await prisma.user.findFirst({
    where: { id: user.id, deletedAt: null },
    include: { departments: true },
  });
  const performerName = actionByUser ? getFullName(actionByUser) : "Unknown";

  if (status !== COMPLETE) {
    send(NotificationType.PIN_STATUS_CHANGED, {
      pinId,
      actionByUser: actionByUser as User,
      oldStatus,
      newStatus: status,
      excludeIds: [user.id],
    });
  }

  if (updatedPin.externalReporterEmail) {
    await enqueueExternalStatusEmail(
      updatedPin.externalReporterEmail,
      updatedPin.title,
      status,
      updatedPin.location?.name,
    );
  }

  await pinLogService.logAction({
    pinId,
    action: PinLogAction.STATUS_CHANGED,
    performedById: user.id,
    isSystemAction: false,
    assigneeIdAtTime: updatedPin.assigneeId,
    oldStatus,
    newStatus: status,
    metadata: { oldStatus, newStatus: status, updateScope },
  });

  sendPinLogChatMessage({
    pinId,
    action: PinLogAction.STATUS_CHANGED,
    performerId: user.id,
    performerName,
    isSystemAction: false,
    oldStatus,
    newStatus: status,
  });

  try {
    await syncPinChat(pinId);
  } catch (chatSyncError) {
    log.error({ err: chatSyncError }, "Error syncing Stream Chat");
  }

  return updatedPin;
};

export const reassign = async (
  pinId: string,
  data: {
    assigneeId?: string | null;
    departmentId: string;
    updateScope?: "this_instance" | "this_and_future";
  },
  user: IUserToken,
) => {
  const { assigneeId, departmentId, updateScope } = data;

  const existingPin = await prisma.pin.findFirst({
    where: { id: pinId, deletedAt: null },
    include: pinsWithFullRelations.include,
  });

  if (!existingPin) {
    throw Boom.notFound("Pin not found");
  }

  if (existingPin.convertedFromPinAt) {
    throw Boom.badRequest(
      "This pin has been converted to an incident and is now read-only",
    );
  }

  const department = await prisma.department.findFirst({
    where: { id: departmentId },
    select: { id: true },
  });
  if (!department) {
    throw Boom.notFound("Department not found");
  }

  const oldAssigneeId = existingPin.assigneeId;
  const updateData: Record<string, unknown> = { departmentId };
  if (assigneeId !== undefined) {
    updateData.assigneeId = assigneeId;
  }

  const updatedPin = await prisma.pin.update({
    where: { id: pinId },
    data: updateData,
    include: pinsWithFullRelations.include,
  });

  const newAssigneeId = updatedPin.assigneeId;
  const assigneeChanged = oldAssigneeId !== newAssigneeId;
  const departmentChanged =
    existingPin.departmentId !== updatedPin.departmentId;

  const actionByUser = await prisma.user.findFirst({
    where: { id: user.id, deletedAt: null },
    include: { departments: true },
  });
  const performerName = actionByUser ? getFullName(actionByUser) : "Unknown";

  if (assigneeChanged) {
    const reassignType = newAssigneeId
      ? NotificationType.PIN_REASSIGNED_TO_INDIVIDUAL
      : NotificationType.PIN_REASSIGNED_TO_DEPARTMENT;
    send(reassignType, {
      pinId,
      actionByUser: actionByUser as User,
      excludeIds: [user.id, oldAssigneeId].filter(Boolean) as string[],
    });

    send(NotificationType.PIN_REASSIGNED_FOR_FOLLOWERS, {
      pinId,
      actionByUser: actionByUser as User,
      excludeIds: [user.id, oldAssigneeId, newAssigneeId].filter(
        Boolean,
      ) as string[],
    });

    if (oldAssigneeId && oldAssigneeId !== user.id) {
      send(NotificationType.PIN_UNASSIGNED, {
        pinId,
        actionByUser: actionByUser as User,
        recipientIds: [oldAssigneeId],
        excludeIds: [user.id],
      });
    }
  } else if (departmentChanged && !newAssigneeId) {
    send(NotificationType.PIN_REASSIGNED_TO_DEPARTMENT, {
      pinId,
      actionByUser: actionByUser as User,
      excludeIds: [user.id],
    });

    send(NotificationType.PIN_REASSIGNED_FOR_FOLLOWERS, {
      pinId,
      actionByUser: actionByUser as User,
      excludeIds: [user.id],
    });
  }

  if (assigneeChanged || departmentChanged) {
    const currentFollowerIds = updatedPin.followers.map((f: any) => f.id);
    if (!currentFollowerIds.includes(user.id)) {
      await updateFollowers(pinId, [...currentFollowerIds, user.id], user);
    }
  }

  await pinLogService.logAction({
    pinId,
    action: PinLogAction.REASSIGNED,
    performedById: user.id,
    isSystemAction: false,
    assigneeIdAtTime: updatedPin.assigneeId,
    metadata: {
      oldAssigneeId,
      newAssigneeId,
      oldDepartmentId: existingPin.departmentId,
      newDepartmentId: updatedPin.departmentId,
      updateScope,
    },
  });

  const oldAssigneeName = existingPin.assignee
    ? getFullName(existingPin.assignee)
    : undefined;
  const newAssigneeName = updatedPin.assignee
    ? getFullName(updatedPin.assignee)
    : undefined;
  const oldDepartmentName = existingPin.department?.name;
  const newDepartmentName = updatedPin.department?.name;

  sendPinLogChatMessage({
    pinId,
    action: PinLogAction.REASSIGNED,
    performerId: user.id,
    performerName,
    isSystemAction: false,
    oldAssigneeName,
    newAssigneeName,
    oldDepartmentName,
    newDepartmentName,
  });

  if (updateScope === "this_and_future" && existingPin.recurrenceId) {
    const templateData: Record<string, unknown> = { departmentId };
    if (assigneeId !== undefined) {
      templateData.assigneeId = assigneeId;
    }
    try {
      await updateSeriesTemplate(existingPin.recurrenceId, templateData);
    } catch (error) {
      log.error(
        { err: error },
        "Error propagating reassign to series template",
      );
    }
  }

  try {
    await syncPinChat(pinId);
  } catch (chatSyncError) {
    log.error({ err: chatSyncError }, "Error syncing Stream Chat");
  }

  return updatedPin;
};

export const markComplete = async (
  pinId: string,
  data: any,
  user: IUserToken,
) => {
  const result = await prisma.$transaction(async (tx) => {
    const pin = await tx.pin.findFirst({
      where: { id: pinId, deletedAt: null },
      include: {
        assignee: {
          include: { departments: true },
        },
        department: true,
        reportedBy: true,
      },
    });

    if (!pin) {
      throw Boom.notFound("Pin not found");
    }

    const originalAssigneeId = pin.assigneeId;

    const updateData: any = { status: COMPLETE };

    if (pin.status === CANCELLED) {
      updateData.description = cleanCancellationText(pin.description);
    }

    const updatedPin = await tx.pin.update({
      where: { id: pinId },
      data: updateData,
      include: {
        assignee: userWithDepartments,
        reportedBy: userWithDepartments,
        department: true,
        followers: true,
        location: true,
      },
    });

    const completion = await tx.pinCompletion.upsert({
      where: { pinId },
      create: {
        pinId,
        completedById: user.id,
        totalTimeMinutes: data.timeSpentMinutes,
        noteContent: data.noteContent,
        tenantId: getTenantId(),
        media: data.mediaIds
          ? { connect: data.mediaIds.map((id: string) => ({ id })) }
          : undefined,
      },
      update: {
        completedById: user.id,
        completedAt: new Date(),
        totalTimeMinutes: data.timeSpentMinutes,
        noteContent: data.noteContent,
        media: data.mediaIds
          ? { set: data.mediaIds.map((id: string) => ({ id })) }
          : undefined,
      },
      include: {
        completedBy: userWithDepartments,
        media: mediaWithUploader,
      },
    });

    const currentUser = await tx.user.findFirst({
      where: { id: user.id },
    });

    if (currentUser) {
      await pinLogService.logAction({
        pinId,
        action: PinLogAction.COMPLETION_DETAILS,
        performedById: user.id,
        isSystemAction: false,
        assigneeIdAtTime: updatedPin.assigneeId,
        metadata: {
          noteContent: data.noteContent,
          timeSpentMinutes: data.timeSpentMinutes,
          media: completion.media || [],
        },
      });

      sendPinLogChatMessage({
        pinId,
        action: PinLogAction.COMPLETION_DETAILS,
        performerId: user.id,
        performerName: getFullName(currentUser),
        isSystemAction: false,
        noteContent: data.noteContent,
        timeSpentMinutes: data.timeSpentMinutes,
      });
    }

    return {
      pin: updatedPin,
      completion,
      originalAssigneeId,
    };
  });

  const currentUser = await prisma.user.findFirst({
    where: { id: user.id, deletedAt: null },
  });

  if (currentUser) {
    send("PIN_RESOLVED", {
      pinId: result.pin.id,
      actionByUser: currentUser,
      excludeIds: [user.id],
    });
  }

  if (result.pin.externalReporterEmail) {
    await enqueueExternalStatusEmail(
      result.pin.externalReporterEmail,
      result.pin.title,
      "COMPLETE",
      result.pin.location?.name,
    );
  }

  try {
    await syncPinChat(pinId);
  } catch (chatSyncError) {
    log.error(
      { err: chatSyncError },
      "Error syncing Stream Chat after completion",
    );
  }

  return result.pin;
};
