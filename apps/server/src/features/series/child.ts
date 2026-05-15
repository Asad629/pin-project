import {
  PinRecurrence,
  PinTrigger,
  Source,
  type RecurrenceFollower as PrismaRecurrenceFollower,
} from "@pin/database/generated/client";

import { getOrCreatePinChannel } from "@/features/chat/streamClient";
import { send } from "@/features/notifications/service";
import { updateFollowers } from "@/features/pins/followers/utils";
import {
  PinLogAction,
  pinLogService,
} from "@/features/pins/logs/PinLogService";
import { getTenant } from "@/lib/tenantContext";
import type IUserToken from "@/types/IUserToken";
import prisma from "@pin/database";
import { advanceToNextOccurrence, calculateDueDateTime } from "./calculations";
import { getAnchorDay } from "./date-helpers";
import { toSchedulingContext } from "./types";

export interface RecurringChildPinData {
  urgent: boolean;
  title: string;
  description?: string | null;
  coordinates?: string | null;
  levelId?: string | null;
  departmentId?: string | null;
  reportedById?: string;
  source?: Source;
  triggerReason?: PinTrigger;
  dueDateTime: Date;
  assigneeId?: string | null;
  isPrivate: boolean;
  equipmentId?: string | null;
  recurrenceId: string;
  locationId?: string | null;
  groupId?: string | null;
  aiAssisted?: boolean;
  aiModel?: string | null;
}

interface RecurrenceFormFieldInput {
  name: string;
  position: number;
  required: boolean;
}

export const createRecurringChildPin = async (
  pinData: RecurringChildPinData,
  options: {
    mediaIds?: string[];
    checklistItems?: string[];
    formFields?: RecurrenceFormFieldInput[];
  } = {},
) => {
  const { mediaIds = [], checklistItems = [], formFields = [] } = options;
  const tenant = getTenant();

  return prisma.pin.create({
    data: {
      urgent: pinData.urgent,
      title: pinData.title,
      description: pinData.description,
      coordinates: pinData.coordinates,
      levelId: pinData.levelId,
      departmentId: pinData.departmentId,
      source: pinData.source,
      triggerReason: pinData.triggerReason,
      dueDateTime: pinData.dueDateTime,
      assigneeId: pinData.assigneeId ?? null,
      isPrivate: pinData.isPrivate,
      equipmentId: pinData.equipmentId ?? null,
      recurrenceId: pinData.recurrenceId,
      locationId: pinData.locationId ?? null,
      groupId: pinData.groupId ?? null,
      aiAssisted: pinData.aiAssisted ?? false,
      aiModel: pinData.aiModel ?? null,
      tenantId: tenant.id,
      media:
        mediaIds.length > 0
          ? { connect: mediaIds.map((id) => ({ id })) }
          : undefined,
      checklistItems:
        checklistItems.length > 0
          ? {
              create: checklistItems.map((text, index) => ({
                text,
                position: index,
                modifiedBy: pinData.reportedById ?? null,
                tenantId: tenant.id,
              })),
            }
          : undefined,
      formFields:
        formFields.length > 0
          ? {
              create: formFields.map((field) => ({
                name: field.name,
                position: field.position,
                required: field.required,
                modifiedBy: pinData.reportedById ?? null,
                tenantId: tenant.id,
              })),
            }
          : undefined,
    },
    include: {
      reportedBy: {
        include: { departments: true },
      },
      assignee: { include: { departments: true } },
      department: true,
    },
  });
};

export const setupRecurringChildFollowers = async (
  childPin: {
    id: string;
    reportedById: string | null;
    assigneeId: string | null;
  },
  followers: PrismaRecurrenceFollower[],
  initialReportedBy?: string | null,
) => {
  const tenant = getTenant();
  const followerIds = new Set<string>();
  const reportedById = childPin.reportedById ?? initialReportedBy;

  const includedFollowers = followers.filter((f) => !f.excluded);
  const excludedFollowers = followers.filter((f) => f.excluded);

  for (const f of includedFollowers) {
    followerIds.add(f.userId);
  }

  if (reportedById) followerIds.add(reportedById);
  if (childPin.assigneeId) {
    followerIds.add(childPin.assigneeId);
  }

  for (const f of excludedFollowers) {
    followerIds.delete(f.userId);
  }

  if (reportedById) {
    const systemUser: IUserToken = {
      id: reportedById,
      tenantId: tenant.id,
      roleId: "system",
      scope: "ALL",
      permissions: [],
      type: "access",
    };

    await updateFollowers(
      childPin.id,
      Array.from(followerIds),
      systemUser,
      true,
    );
  }

  await pinLogService.logAction({
    pinId: childPin.id,
    action: PinLogAction.CREATED,
    performedById: null,
    isSystemAction: true,
    assigneeIdAtTime: childPin.assigneeId,
  });
};

export const createFirstRecurringChild = async (
  recurrence: PinRecurrence,
  mediaIds: string[],
  checklistItems: string[],
  fallbackReportedById: string | null,
) => {
  const tenant = getTenant();
  const timezone = tenant.timezone;
  const scheduling = toSchedulingContext(recurrence);

  const dueDateTime = calculateDueDateTime(
    recurrence.nextOccurrence,
    recurrence.frequency,
    scheduling,
    timezone,
    recurrence.timeOfDay ?? undefined,
  );

  let equipmentLocationId = recurrence.locationId;
  if (recurrence.equipmentId) {
    const equipment = await prisma.equipment.findFirst({
      where: { id: recurrence.equipmentId },
      select: { locationId: true },
    });

    if (equipment?.locationId) {
      equipmentLocationId = equipment.locationId;
    }
  }

  const recurrenceWithRelations = await prisma.pinRecurrence.findFirst({
    where: { id: recurrence.id },
    include: {
      followers: true,
      formFields: true,
    },
  });

  const formFields = (recurrenceWithRelations?.formFields ?? []).map((f) => ({
    name: f.name,
    position: f.position,
    required: f.required,
  }));

  const childPin = await createRecurringChildPin(
    {
      urgent: recurrence.urgent,
      title: recurrence.title,
      description: recurrence.description,
      coordinates: recurrence.coordinates,
      levelId: recurrence.levelId,
      departmentId: recurrence.departmentId,
      source: Source.SYSTEM,
      triggerReason: PinTrigger.RECURRING_SCHEDULE,
      dueDateTime,
      assigneeId: recurrence.assigneeId,
      isPrivate: recurrence.isPrivate,
      equipmentId: recurrence.equipmentId,
      recurrenceId: recurrence.id,
      locationId: equipmentLocationId,
      groupId: recurrence.pinGroupId,
      aiAssisted: recurrence.aiAssisted,
      aiModel: recurrence.aiModel,
    },
    {
      mediaIds,
      checklistItems,
      formFields,
    },
  );

  const initialMembers = [childPin.reportedById, childPin.assigneeId].filter(
    Boolean,
  ) as string[];

  await getOrCreatePinChannel({
    pinId: childPin.id,
    creatorId: initialMembers.length ? initialMembers[0] : Source.SYSTEM,
    memberIds: initialMembers,
    pinTitle: childPin.title,
    departmentColor: childPin.department?.color || undefined,
    departmentIcon: childPin.department?.icon || undefined,
  }).catch(() => {});

  await setupRecurringChildFollowers(
    childPin,
    recurrenceWithRelations?.followers ?? [],
    recurrence.reportedById ?? fallbackReportedById,
  );

  const shouldExcludeCreator = childPin.reportedById !== childPin.assigneeId;
  const excludeIds =
    shouldExcludeCreator && childPin.reportedById
      ? [childPin.reportedById]
      : [];

  const assignType = childPin.assigneeId
    ? "PIN_ASSIGNED_TO_INDIVIDUAL"
    : "PIN_ASSIGNED_TO_DEPARTMENT";
  send(assignType, {
    pinId: childPin.id,
    actionByUser: childPin.reportedBy,
    excludeIds,
    systemAction: true,
  });

  send("RECURRING_PIN_CREATED", {
    pinId: childPin.id,
    frequency: recurrence.frequency,
    excludeIds: [],
    systemAction: true,
  });

  const anchorDay = getAnchorDay(recurrence, timezone);

  const { nextOccurrence, shouldDeactivate } = advanceToNextOccurrence(
    recurrence.nextOccurrence,
    {
      frequency: recurrence.frequency,
      endDateTime: recurrence.endDateTime,
      timezone,
      anchorDay,
    },
    scheduling,
  );

  await prisma.pinRecurrence.update({
    where: { id: recurrence.id },
    data: {
      nextOccurrence,
      active: !shouldDeactivate,
      updatedAt: childPin.createdAt,
    },
  });

  return childPin;
};
