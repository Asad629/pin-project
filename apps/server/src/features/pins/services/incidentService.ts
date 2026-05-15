import { getOrCreateIncidentChannel } from "@/features/chat/streamClient";
import {
  IncidentLogAction,
  incidentLogService,
} from "@/features/incidents/logs/IncidentLogService";
import { sendIncidentLogChatMessage } from "@/features/incidents/logs/sendIncidentLogChatMessage";
import { send as sendNotification } from "@/features/notifications/service";
import { getTenantId } from "@/lib/tenantContext";
import { log } from "@/middleware/logger";
import { getFullName } from "@/utils/name";
import Boom from "@hapi/boom";
import prisma from "@pin/database";
import { IncidentType, NotificationType } from "@pin/database/generated/client";
import { PinLogAction, pinLogService } from "../logs/PinLogService";
import { sendPinLogChatMessage } from "../logs/sendPinLogChatMessage";
import { generateCaseId } from "./caseIdGenerator";

interface ConvertToIncidentParams {
  pinId: string;
  followerIds: string[];
  incidentType: IncidentType;
  incidentSubcategory?: string;
  convertedBy: string;
}

export async function convertToIncident(params: ConvertToIncidentParams) {
  const { pinId, followerIds, incidentType, incidentSubcategory, convertedBy } =
    params;

  const pin = await prisma.pin.findFirst({
    where: { id: pinId, deletedAt: null },
    include: {
      followers: { select: { id: true } },
      media: { where: { deletedAt: null }, select: { id: true } },
      reportedBy: {
        include: { departments: true },
      },
      location: true,
    },
  });

  if (!pin) {
    throw Boom.notFound("Pin not found");
  }

  if (pin.convertedFromPinAt) {
    throw Boom.badRequest("This pin has already been converted to an incident");
  }

  if (followerIds.length > 0) {
    const users = await prisma.user.findMany({
      where: {
        id: { in: followerIds },
        deletedAt: null,
      },
      select: { id: true },
    });

    if (users.length !== followerIds.length) {
      throw Boom.badRequest("Invalid user IDs in followers list");
    }
  }

  const reporterIds = pin.reportedById ? [pin.reportedById] : [];
  const allFollowerIds = [...new Set([...followerIds, ...reporterIds])];

  const result = await prisma.$transaction(async (tx) => {
    const caseId = await generateCaseId();

    const incident = await tx.incident.create({
      data: {
        title: pin.title,
        description: pin.description,
        coordinates: pin.coordinates,
        locationId: pin.locationId,
        levelId: pin.levelId,
        reportedById: pin.reportedById,
        source: pin.source,
        triggerReason: pin.triggerReason,
        incidentType,
        incidentSubcategory: incidentSubcategory || null,
        caseId,
        convertedFromPinId: pinId,
        creationPlatform: pin.creationPlatform,
        equipmentId: pin.equipmentId,
        tenantId: getTenantId(),
        followers: {
          connect: allFollowerIds.map((id) => ({ id })),
        },
        media:
          pin.media.length > 0
            ? { connect: pin.media.map((m) => ({ id: m.id })) }
            : undefined,
      },
      include: {
        reportedBy: {
          include: { departments: true },
        },
        location: true,
        followers: true,
        media: { where: { deletedAt: null } },
      },
    });

    await tx.pin.update({
      where: { id: pinId },
      data: { convertedFromPinAt: new Date() },
    });

    await incidentLogService.logAction({
      incidentId: incident.id,
      action: IncidentLogAction.CONVERTED_FROM_PIN,
      performedById: convertedBy,
      isSystemAction: false,
      metadata: { sourcePinId: pinId, incidentType },
    });

    await pinLogService.logAction({
      pinId,
      action: PinLogAction.CONVERTED_TO_INCIDENT,
      performedById: convertedBy,
      isSystemAction: false,
      assigneeIdAtTime: null,
      metadata: { incidentId: incident.id, incidentType },
    });

    return incident;
  });

  const incidentAccessUsers = await prisma.user.findMany({
    where: {
      role: { permissions: { array_contains: ["incidents.read"] } },
      deletedAt: null,
    },
    select: { id: true },
  });
  const incidentMemberIds = [
    ...new Set([...allFollowerIds, ...incidentAccessUsers.map((u) => u.id)]),
  ];
  await getOrCreateIncidentChannel({
    incidentId: result.id,
    creatorId: pin.reportedById ?? convertedBy,
    memberIds: incidentMemberIds,
    incidentTitle: result.title,
  }).catch((error) => {
    log.error(
      { err: error },
      "Error creating incident chat channel on conversion",
    );
  });

  const actionByUser = await prisma.user.findFirst({
    where: { id: convertedBy, deletedAt: null },
    include: { departments: true },
  });

  sendIncidentLogChatMessage({
    incidentId: result.id,
    action: IncidentLogAction.CONVERTED_FROM_PIN,
    performerId: convertedBy,
    performerName: actionByUser ? getFullName(actionByUser) : "Unknown",
    isSystemAction: false,
  });

  sendPinLogChatMessage({
    pinId,
    action: PinLogAction.CONVERTED_TO_INCIDENT,
    performerId: convertedBy,
    performerName: actionByUser ? getFullName(actionByUser) : "Unknown",
    isSystemAction: false,
  });

  sendNotification(NotificationType.INCIDENT_CREATED, {
    pinId,
    incidentId: result.id,
    actionByUser: actionByUser || undefined,
    excludeIds: [convertedBy],
  });

  return result;
}
