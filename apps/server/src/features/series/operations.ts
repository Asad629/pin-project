import { TZDate } from "@date-fns/tz";
import Boom from "@hapi/boom";
import { addDays, isAfter } from "date-fns";

import { getLocationById } from "@/features/locations/utils/locationUtils";
import {
  BLOCKED,
  CANCELLED,
  IN_PROGRESS,
  TODO,
} from "@/features/pins/constants/pinConstants";
import {
  PinLogAction,
  pinLogService,
} from "@/features/pins/logs/PinLogService";
import { sendPinLogChatMessage } from "@/features/pins/logs/sendPinLogChatMessage";
import { getTenant } from "@/lib/tenantContext";
import type IUserToken from "@/types/IUserToken";
import { pinListInclude, userWithDepartments } from "@/utils/commonIncludes";
import { getFullName } from "@/utils/name";
import prisma from "@pin/database";
import {
  DAY_NAMES,
  DEFAULT_HOURLY_END,
  DEFAULT_HOURLY_START,
  calculateEndDateFromOccurrences,
  calculateNextHourlyOccurrence,
  calculateNextOccurrence,
} from "./calculations";
import { getAnchorDay, isMonthlyAnchored } from "./date-helpers";
import type { CloneSeriesParams, RecurrenceConfig } from "./types";
import { buildCancellationText } from "./types";

export const cancelInstance = async (
  pinId: string,
  reason: string | undefined,
  user: IUserToken,
) => {
  const pin = await prisma.pin.findFirst({
    where: { id: pinId, deletedAt: null },
    include: {
      recurrence: true,
      assignee: userWithDepartments,
      reportedBy: userWithDepartments,
      department: true,
      followers: true,
    },
  });

  if (!pin) {
    throw Boom.notFound("Pin not found");
  }

  if (!pin.recurrenceId) {
    throw Boom.badRequest(
      "Only recurring child pins can be cancelled via this endpoint",
    );
  }

  const cancellationMessage = buildCancellationText(reason);

  const updatedPin = await prisma.pin.update({
    where: { id: pinId },
    data: {
      status: CANCELLED,
      description: pin.description
        ? `${pin.description}\n\n${cancellationMessage}`
        : cancellationMessage,
    },
    include: {
      assignee: userWithDepartments,
      reportedBy: userWithDepartments,
      department: true,
      followers: true,
      recurrence: true,
    },
  });

  const currentUser = await prisma.user.findFirst({
    where: { id: user.id, deletedAt: null },
  });

  if (currentUser) {
    await pinLogService.logAction({
      pinId,
      action: PinLogAction.INSTANCE_CANCELLED,
      performedById: user.id,
      isSystemAction: false,
      assigneeIdAtTime: pin.assigneeId,
      oldStatus: pin.status,
      newStatus: updatedPin.status,
      metadata: {
        reason: reason || null,
        cancelledAt: new Date().toISOString(),
      },
    });

    sendPinLogChatMessage({
      pinId,
      action: PinLogAction.INSTANCE_CANCELLED,
      performerId: user.id,
      performerName: getFullName(currentUser),
      isSystemAction: false,
    });
  }

  return updatedPin;
};

export const setRecurrenceGroup = async (
  recurrenceId: string,
  groupId: string | null,
) => {
  const recurrence = await prisma.pinRecurrence.findFirst({
    where: { id: recurrenceId, deletedAt: null },
  });

  if (!recurrence) {
    throw Boom.notFound("Recurrence not found");
  }

  if (groupId) {
    const group = await prisma.pinGroup.findFirst({
      where: { id: groupId, deletedAt: null },
    });
    if (!group) {
      throw Boom.notFound("Pin group not found");
    }
  }

  await prisma.pinRecurrence.update({
    where: { id: recurrenceId },
    data: { pinGroupId: groupId },
  });

  await prisma.pin.updateMany({
    where: { recurrenceId, deletedAt: null },
    data: { groupId },
  });

  return { success: true };
};

const getRecurrenceById = async (recurrenceId: string) => {
  const recurrence = await prisma.pinRecurrence.findFirst({
    where: { id: recurrenceId, deletedAt: null },
  });

  if (!recurrence) {
    throw Boom.notFound("Recurring pin not found");
  }

  return recurrence;
};

export const getLatestChild = async (recurrenceId: string) => {
  return prisma.pin.findFirst({
    where: { recurrenceId, deletedAt: null },
    orderBy: { createdAt: "desc" },
    include: pinListInclude,
  });
};

const logSeriesAction = async (
  pinId: string,
  action: PinLogAction,
  user: IUserToken,
  assigneeIdAtTime: string | null,
  metadata: Record<string, unknown>,
) => {
  const currentUser = await prisma.user.findFirst({
    where: { id: user.id, deletedAt: null },
  });

  if (currentUser) {
    await pinLogService.logAction({
      pinId,
      action,
      performedById: user.id,
      isSystemAction: false,
      assigneeIdAtTime,
      metadata: metadata as Record<
        string,
        string | number | boolean | null | undefined
      >,
    });

    sendPinLogChatMessage({
      pinId,
      action,
      performerId: user.id,
      performerName: getFullName(currentUser),
      isSystemAction: false,
    });
  }
};

export const pauseSeries = async (recurrenceId: string, user: IUserToken) => {
  const recurrence = await getRecurrenceById(recurrenceId);

  if (recurrence.pausedAt) {
    throw Boom.badRequest("Series is already paused");
  }

  if (!recurrence.active) {
    throw Boom.badRequest("Cannot pause an inactive or ended series");
  }

  const pausedAt = new Date();

  const updatedRecurrence = await prisma.pinRecurrence.update({
    where: { id: recurrence.id },
    data: {
      pausedAt,
      pausedById: user.id,
    },
  });

  const latestChild = await getLatestChild(recurrenceId);
  if (latestChild) {
    await logSeriesAction(
      latestChild.id,
      PinLogAction.SERIES_PAUSED,
      user,
      latestChild.assigneeId,
      { pausedAt: pausedAt.toISOString() },
    );
  }

  return updatedRecurrence;
};

export const resumeSeries = async (recurrenceId: string, user: IUserToken) => {
  const tenant = getTenant();
  const recurrence = await getRecurrenceById(recurrenceId);

  if (!recurrence.pausedAt) {
    throw Boom.badRequest("Series is not paused");
  }

  if (!recurrence.active) {
    throw Boom.badRequest("Cannot resume an inactive or ended series");
  }

  const resumedAt = new Date();
  const timezone = tenant.timezone;

  let nextOccurrence: Date;
  if (recurrence.frequency === "HOURLY") {
    const hourlyStartTime = recurrence.hourlyStartTime || DEFAULT_HOURLY_START;
    const hourlyEndTime = recurrence.hourlyEndTime || DEFAULT_HOURLY_END;
    nextOccurrence = calculateNextHourlyOccurrence(
      resumedAt,
      hourlyStartTime,
      hourlyEndTime,
      timezone,
    );
  } else {
    const anchorDay = getAnchorDay(recurrence, timezone);
    nextOccurrence = calculateNextOccurrence(
      resumedAt,
      recurrence.frequency,
      recurrence.timeOfDay,
      recurrence.dayOfWeek || undefined,
      timezone,
      anchorDay,
    );
  }

  const shouldDeactivate = recurrence.endDateTime
    ? isAfter(nextOccurrence, recurrence.endDateTime)
    : false;

  if (shouldDeactivate) {
    throw Boom.badRequest("Cannot resume: series end date has passed");
  }

  const updatedRecurrence = await prisma.pinRecurrence.update({
    where: { id: recurrence.id },
    data: {
      pausedAt: null,
      pausedById: null,
      nextOccurrence,
    },
  });

  const latestChild = await getLatestChild(recurrenceId);
  if (latestChild) {
    await logSeriesAction(
      latestChild.id,
      PinLogAction.SERIES_RESUMED,
      user,
      latestChild.assigneeId,
      {
        resumedAt: resumedAt.toISOString(),
        nextOccurrence: nextOccurrence.toISOString(),
      },
    );
  }

  return updatedRecurrence;
};

export const endSeries = async (
  recurrenceId: string,
  options: {
    endType: "immediately" | "specific_date" | "occurrences";
    endDate?: string;
    occurrencesCount?: number;
  },
  user: IUserToken,
) => {
  const tenant = getTenant();
  const recurrence = await getRecurrenceById(recurrenceId);

  if (!recurrence.active) {
    throw Boom.badRequest("Cannot end an already-ended or inactive series");
  }

  let calculatedEndDateTime: Date;

  switch (options.endType) {
    case "immediately":
      calculatedEndDateTime = new Date();
      break;

    case "specific_date":
      if (!options.endDate) {
        throw Boom.badRequest(
          "End date is required for specific_date end type",
        );
      }
      calculatedEndDateTime = new Date(options.endDate);
      break;

    case "occurrences":
      if (!options.occurrencesCount || options.occurrencesCount < 1) {
        throw Boom.badRequest(
          "Occurrences count is required and must be positive for occurrences end type",
        );
      }
      calculatedEndDateTime = calculateEndDateFromOccurrences(
        recurrence,
        options.occurrencesCount,
        tenant.timezone,
      );
      break;

    default:
      throw Boom.badRequest("Invalid end type");
  }

  const now = new Date();
  const shouldDeactivate =
    calculatedEndDateTime <= now ||
    isAfter(recurrence.nextOccurrence, calculatedEndDateTime);

  const updatedRecurrence = await prisma.pinRecurrence.update({
    where: { id: recurrence.id },
    data: {
      endDateTime: calculatedEndDateTime,
      active: !shouldDeactivate,
    },
  });

  const latestChild = await getLatestChild(recurrenceId);
  if (latestChild) {
    await logSeriesAction(
      latestChild.id,
      PinLogAction.SERIES_ENDED,
      user,
      latestChild.assigneeId,
      {
        endType: options.endType,
        endDateTime: calculatedEndDateTime.toISOString(),
        occurrencesCount: options.occurrencesCount,
      },
    );
  }

  return updatedRecurrence;
};

export const deleteSeries = async (
  recurrenceId: string,
  options: { cancelOpenInstances: boolean },
  user: IUserToken,
) => {
  const recurrence = await getRecurrenceById(recurrenceId);

  const now = new Date();
  const isEnded =
    !recurrence.active ||
    (recurrence.endDateTime && recurrence.endDateTime <= now);

  if (!isEnded) {
    throw Boom.badRequest("Cannot delete a series that has not ended");
  }

  if (options.cancelOpenInstances) {
    await prisma.pin.updateMany({
      where: {
        recurrenceId,
        deletedAt: null,
        status: { in: [TODO, IN_PROGRESS, BLOCKED] },
      },
      data: { status: CANCELLED },
    });
  }

  const latestChild = await getLatestChild(recurrenceId);
  if (latestChild) {
    await logSeriesAction(
      latestChild.id,
      PinLogAction.SERIES_DELETED,
      user,
      latestChild.assigneeId,
      {
        deletedAt: now.toISOString(),
        cancelledOpenInstances: options.cancelOpenInstances,
      },
    );
  }

  await prisma.pin.updateMany({
    where: { recurrenceId, deletedAt: null },
    data: { recurrenceId: null },
  });

  await prisma.pinRecurrence.update({
    where: { id: recurrence.id },
    data: { deletedAt: now },
  });

  return { success: true };
};

export const updateSchedule = async (
  recurrenceId: string,
  newTimeOfDay: string,
  effectiveDate: string,
  user: IUserToken,
  newCreationDate?: string,
  newDaysToComplete?: number,
) => {
  const tenant = getTenant();
  const recurrence = await getRecurrenceById(recurrenceId);

  if (!recurrence.active) {
    throw Boom.badRequest(
      "Cannot update schedule on an ended or inactive series",
    );
  }

  const latestChild = await getLatestChild(recurrenceId);

  const timezone = tenant.timezone;
  const oldTimeOfDay = recurrence.timeOfDay;
  const oldDaysToComplete = recurrence.daysToComplete ?? 0;
  const daysToComplete =
    newDaysToComplete !== undefined ? newDaysToComplete : oldDaysToComplete;

  const oldDueDateObj = addDays(
    new TZDate(recurrence.nextOccurrence, timezone),
    oldDaysToComplete,
  );
  const oldDueDate = oldDueDateObj.toISOString();

  if (
    newCreationDate &&
    isMonthlyAnchored(recurrence.frequency) &&
    latestChild
  ) {
    throw Boom.badRequest(
      "Cannot change creation date for monthly-anchored series after instances have been generated. End this series and start a new one instead.",
    );
  }

  const updateData: {
    timeOfDay?: string;
    nextOccurrence?: Date;
    dayOfWeek?: string;
    startDateTime?: Date;
    daysToComplete?: number;
  } = {};

  if (
    newDaysToComplete !== undefined &&
    newDaysToComplete !== oldDaysToComplete
  ) {
    updateData.daysToComplete = newDaysToComplete;
  }

  let newDayOfWeek = recurrence.dayOfWeek;
  let newDueDate: string | undefined;

  if (
    newCreationDate &&
    (recurrence.frequency === "WEEKLY" ||
      recurrence.frequency === "BIWEEKLY" ||
      isMonthlyAnchored(recurrence.frequency))
  ) {
    const creationDateObj = new Date(newCreationDate);
    const creationDateInTz = new TZDate(creationDateObj, timezone);

    updateData.nextOccurrence = creationDateInTz;

    if (isMonthlyAnchored(recurrence.frequency)) {
      updateData.startDateTime = creationDateInTz;
    } else {
      newDayOfWeek = DAY_NAMES[creationDateInTz.getDay()];
      updateData.dayOfWeek = newDayOfWeek;
    }

    const newDueDateObj = addDays(creationDateInTz, daysToComplete);
    newDueDate = newDueDateObj.toISOString();

    if (
      latestChild &&
      latestChild.recurrenceId &&
      latestChild.status === "TODO"
    ) {
      await prisma.pin.update({
        where: { id: latestChild.id },
        data: { dueDateTime: newDueDateObj },
      });
    }
  } else {
    const effectiveDateObj = new Date(effectiveDate);
    const anchorDay = getAnchorDay(recurrence, timezone);

    const nextOccurrence = calculateNextOccurrence(
      effectiveDateObj,
      recurrence.frequency,
      newTimeOfDay,
      recurrence.dayOfWeek || undefined,
      timezone,
      anchorDay,
    );

    updateData.timeOfDay = newTimeOfDay;
    updateData.nextOccurrence = nextOccurrence;
  }

  const updatedRecurrence = await prisma.pinRecurrence.update({
    where: { id: recurrence.id },
    data: updateData,
  });

  if (latestChild) {
    await logSeriesAction(
      latestChild.id,
      PinLogAction.SCHEDULE_UPDATED,
      user,
      latestChild.assigneeId,
      {
        oldTimeOfDay,
        newTimeOfDay,
        frequency: recurrence.frequency,
        dayOfWeek: recurrence.dayOfWeek,
        newDayOfWeek: newDayOfWeek,
        daysToComplete,
        ...(newCreationDate && { oldDueDate, newDueDate }),
      },
    );
  }

  return updatedRecurrence;
};

export const cloneSeriesByRecurrenceId = async (
  recurrenceId: string,
  params: CloneSeriesParams,
  user: IUserToken,
  createPin: (pin: Record<string, unknown>) => Promise<Record<string, unknown>>,
) => {
  const tenant = getTenant();
  const recurrence = await getRecurrenceById(recurrenceId);

  let assigneeId: string | null = recurrence.assigneeId;
  let departmentId: string | null = recurrence.departmentId;

  if (params.assignee) {
    if (params.assignee.userId) {
      const assigneeUser = await prisma.user.findFirst({
        where: { id: params.assignee.userId },
        include: { departments: true },
      });
      if (assigneeUser) {
        assigneeId = assigneeUser.id;
        departmentId = assigneeUser.departments[0]?.id ?? null;
      }
    } else if (params.assignee.departmentId) {
      assigneeId = null;
      departmentId = params.assignee.departmentId;
    }
  }

  let locationId: string | null = recurrence.locationId;
  let coordinates: string | null = recurrence.coordinates;
  let levelId: string | null = recurrence.levelId;

  if (params.location) {
    if (params.location.mappedinLocationId) {
      const location = await getLocationById(
        params.location.mappedinLocationId,
      );
      if (location) {
        locationId = location.id;
      }
    }
    coordinates = params.location.coordinates || null;
    levelId = params.location.levelId || null;
  }

  const sourceChecklistItems = await prisma.recurrenceChecklistItem.findMany({
    where: { recurrenceId: recurrence.id },
    orderBy: { position: "asc" },
  });

  const checklistItems =
    params.checklistItems && params.checklistItems.length > 0
      ? params.checklistItems
      : sourceChecklistItems.map((item) => item.text);

  const recurrenceConfig: RecurrenceConfig = {
    enabled: true,
    frequency: params.recurrence.frequency,
    time: params.recurrence.time,
    firstOccurrenceDate: params.recurrence.firstOccurrenceDate || null,
    daysToComplete:
      params.recurrence.daysToComplete ?? recurrence.daysToComplete ?? 0,
    hourlyStartTime: params.recurrence.hourlyStartTime,
    hourlyEndTime: params.recurrence.hourlyEndTime,
    endDateTime: params.recurrence.endDateTime || null,
    timezone: tenant.timezone,
  };

  const newPin = await createPin({
    title: params.title,
    description: recurrence.description,
    urgent: recurrence.urgent,
    isPrivate: recurrence.isPrivate,
    reportedById: user.id,
    departmentId,
    assigneeId,
    coordinates,
    levelId,
    locationId,
    equipmentId: params.equipmentId ?? recurrence.equipmentId,
    dueDateTime: null,
    mappedinLocationId:
      params.location?.mappedinLocationId ?? recurrence.mappedinLocationId,
    checklistItems,
    recurrenceConfig,
    mediaIds: [],
    followerIds: [user.id],
  });

  return newPin;
};
