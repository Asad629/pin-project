import { TZDate } from "@date-fns/tz";

import { getTenant, getTenantId } from "@/lib/tenantContext";
import prisma from "@pin/database";
import {
  DAY_NAMES,
  calculateNextHourlyOccurrence,
  calculateNextOccurrence,
} from "./calculations";
import {
  getAnchorDay,
  parseISOToMidnight,
  setToEndOfDay,
} from "./date-helpers";
import type { RecurrenceConfig } from "./types";

export interface TemplateData {
  title?: string | null;
  description?: string | null;
  departmentId?: string | null;
  assigneeId?: string | null;
  reportedById?: string | null;
  urgent?: boolean;
  isPrivate?: boolean;
  coordinates?: string | null;
  levelId?: string | null;
  locationId?: string | null;
  mappedinLocationId?: string | null;
  equipmentId?: string | null;
  groupId?: string | null;
  dueDateTime?: string | Date | null;
  aiAssisted?: boolean;
  aiModel?: string | null;
}

export const createRecurrence = async (
  templateData: TemplateData,
  recurrence: RecurrenceConfig,
  mediaIds: string[] = [],
  checklistItems: string[] = [],
  followerIds?: string[],
) => {
  const tenant = getTenant();
  const timezone = tenant.timezone;

  let baseDateTime: Date;

  if (recurrence.firstOccurrenceDate) {
    const parsedMidnight = parseISOToMidnight(
      recurrence.firstOccurrenceDate,
      timezone,
    );
    if (recurrence.frequency === "HOURLY") {
      const now = new Date();
      baseDateTime = now > parsedMidnight ? now : parsedMidnight;
    } else {
      baseDateTime = parsedMidnight;
    }
  } else {
    let dateString: string;
    if (templateData.dueDateTime) {
      dateString =
        typeof templateData.dueDateTime === "string"
          ? templateData.dueDateTime
          : templateData.dueDateTime.toISOString();
    } else {
      dateString = new Date().toISOString();
    }
    baseDateTime = parseISOToMidnight(dateString, timezone);
  }

  const normalizedStart = baseDateTime;

  const templateColumns = {
    title: templateData.title ?? "",
    description: templateData.description ?? null,
    departmentId: templateData.departmentId ?? null,
    assigneeId: templateData.assigneeId ?? null,
    reportedById: templateData.reportedById ?? null,
    urgent: templateData.urgent ?? false,
    isPrivate: templateData.isPrivate ?? false,
    coordinates: templateData.coordinates ?? null,
    levelId: templateData.levelId ?? null,
    locationId: templateData.locationId ?? null,
    mappedinLocationId: templateData.mappedinLocationId ?? null,
    equipmentId: templateData.equipmentId ?? null,
    aiAssisted: templateData.aiAssisted ?? false,
    aiModel: templateData.aiModel ?? null,
  };

  const schedulingColumns: {
    daysToComplete?: number;
    hourlyStartTime?: string;
    hourlyEndTime?: string;
    pinGroupId?: string | null;
  } = {};

  schedulingColumns.daysToComplete = recurrence.daysToComplete ?? 0;

  if (recurrence.frequency === "HOURLY") {
    if (recurrence.hourlyStartTime)
      schedulingColumns.hourlyStartTime = recurrence.hourlyStartTime;
    if (recurrence.hourlyEndTime)
      schedulingColumns.hourlyEndTime = recurrence.hourlyEndTime;
  }

  schedulingColumns.pinGroupId = templateData.groupId ?? null;

  const endDate = recurrence.endDateTime
    ? (() => {
        const endDateLocal = new TZDate(
          new Date(recurrence.endDateTime),
          timezone,
        );
        return setToEndOfDay(endDateLocal);
      })()
    : null;

  let dayOfWeek = recurrence.day || null;
  const effectiveTime = recurrence.time;

  if (
    (recurrence.frequency === "WEEKLY" ||
      recurrence.frequency === "BIWEEKLY") &&
    recurrence.firstOccurrenceDate
  ) {
    const firstOccurrenceInTz = parseISOToMidnight(
      recurrence.firstOccurrenceDate,
      timezone,
    );
    dayOfWeek = DAY_NAMES[firstOccurrenceInTz.getDay()];
  }

  let nextOccurrence: Date;

  if (
    recurrence.frequency === "HOURLY" &&
    recurrence.hourlyStartTime &&
    recurrence.hourlyEndTime
  ) {
    nextOccurrence = calculateNextHourlyOccurrence(
      normalizedStart,
      recurrence.hourlyStartTime,
      recurrence.hourlyEndTime,
      timezone,
    );
  } else {
    const anchorDay = getAnchorDay(
      { frequency: recurrence.frequency, startDateTime: normalizedStart },
      timezone,
    );
    nextOccurrence = calculateNextOccurrence(
      normalizedStart,
      recurrence.frequency,
      effectiveTime,
      dayOfWeek || undefined,
      timezone,
      anchorDay,
    );
  }

  const timeOfDayToStore =
    recurrence.frequency === "HOURLY" && recurrence.hourlyStartTime
      ? recurrence.hourlyStartTime
      : recurrence.time;

  const tenantId = getTenantId();

  const result = await prisma.pinRecurrence.create({
    data: {
      frequency: recurrence.frequency,
      timeOfDay: timeOfDayToStore,
      dayOfWeek,
      startDateTime: normalizedStart,
      endDateTime: endDate,
      nextOccurrence,
      timezone,
      tenantId,
      ...templateColumns,
      active: true,
      ...schedulingColumns,
    },
  });

  const followersToStore = followerIds ?? [];

  if (followersToStore.length > 0) {
    await prisma.recurrenceFollower.createMany({
      data: followersToStore.map((userId) => ({
        recurrenceId: result.id,
        userId,
        tenantId,
        excluded: false,
      })),
      skipDuplicates: true,
    });
  }

  if (mediaIds.length > 0) {
    await prisma.recurrenceMedia.createMany({
      data: mediaIds.map((mediaId) => ({
        recurrenceId: result.id,
        mediaId,
        tenantId,
      })),
    });
  }

  if (checklistItems.length > 0) {
    await prisma.recurrenceChecklistItem.createMany({
      data: checklistItems.map((text, position) => ({
        recurrenceId: result.id,
        tenantId,
        text,
        position,
      })),
    });
  }

  return result;
};
