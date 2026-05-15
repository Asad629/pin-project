import { getOrCreatePinChannel } from "@/features/chat/streamClient";
import { sendGroupedRecurringNotifications } from "@/features/notifications/service";
import {
  advanceToNextOccurrence,
  calculateDueDateTime,
  createRecurringChildPin,
  getAnchorDay,
  setupRecurringChildFollowers,
} from "@/features/series";
import { toSchedulingContext } from "@/features/series/types";
import { getTenant } from "@/lib/tenantContext";
import { log } from "@/middleware/logger";
import prisma from "@pin/database";
import {
  PinTrigger,
  Source,
  type PinRecurrence,
} from "@pin/database/generated/client";
import type {
  CreatedPinDetail,
  RecurrenceError,
  TenantRecurringPinResult,
} from "./recurring-pins.types";

const buildNewPinData = (
  recurrence: PinRecurrence & {
    media: Array<{ mediaId: string }>;
    checklistItems: Array<{ text: string; position: number }>;
    formFields: Array<{ name: string; position: number; required: boolean }>;
  },
  locationId: string | null,
  timezone: string,
) => {
  const scheduling = toSchedulingContext(recurrence);
  const dueDateTime = calculateDueDateTime(
    recurrence.nextOccurrence,
    recurrence.frequency,
    scheduling,
    timezone,
    recurrence.timeOfDay ?? undefined,
  );

  return {
    urgent: recurrence.urgent,
    title: recurrence.title,
    description: recurrence.description,
    coordinates: recurrence.coordinates,
    levelId: recurrence.levelId,
    departmentId: recurrence.departmentId,
    mediaIds: recurrence.media.map((m) => m.mediaId),
    source: Source.SYSTEM,
    triggerReason: PinTrigger.RECURRING_SCHEDULE,
    dueDateTime,
    assigneeId: recurrence.assigneeId ?? null,
    isPrivate: recurrence.isPrivate,
    equipmentId: recurrence.equipmentId ?? null,
    recurrenceId: recurrence.id,
    locationId,
    checklistItems: recurrence.checklistItems
      .sort((a, b) => a.position - b.position)
      .map((c) => c.text),
    groupId: recurrence.pinGroupId ?? null,
    aiAssisted: recurrence.aiAssisted,
    aiModel: recurrence.aiModel,
  };
};

const claimAndAdvanceRecurrence = async (recurrence: PinRecurrence) => {
  const tenant = getTenant();
  const timezone = tenant.timezone;
  const scheduling = toSchedulingContext(recurrence);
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

  const { count } = await prisma.pinRecurrence.updateMany({
    where: {
      id: recurrence.id,
      nextOccurrence: recurrence.nextOccurrence,
    },
    data: {
      nextOccurrence,
      active: !shouldDeactivate,
      updatedAt: new Date(),
    },
  });

  if (count === 0) return null;

  return {
    nextOccurrence,
    deactivated: shouldDeactivate,
  };
};

export const generateRecurringPins =
  async (): Promise<TenantRecurringPinResult> => {
    const tenant = getTenant();
    const startTime = Date.now();
    const now = new Date();

    const pinsCreated: CreatedPinDetail[] = [];
    const errors: RecurrenceError[] = [];

    const activeRecurrences = await prisma.pinRecurrence.findMany({
      where: {
        active: true,
        pausedAt: null,
        deletedAt: null,
        nextOccurrence: { lte: now },
        OR: [{ endDateTime: null }, { endDateTime: { gt: now } }],
      },
      include: {
        followers: true,
        media: true,
        checklistItems: true,
        formFields: true,
      },
    });

    const createdPinsForGrouping: Array<{
      newPin: Awaited<ReturnType<typeof createRecurringChildPin>>;
      recurrence: PinRecurrence;
      shouldExcludeCreator: boolean;
      scheduledTime: string;
    }> = [];

    const equipmentIds = activeRecurrences
      .map((r) => r.equipmentId)
      .filter((id): id is string => !!id);

    const equipmentLocationMap = new Map<string, string>();
    if (equipmentIds.length > 0) {
      const equipment = await prisma.equipment.findMany({
        where: { id: { in: equipmentIds } },
        select: { id: true, locationId: true },
      });
      equipment.forEach((e) => {
        if (e.locationId) {
          equipmentLocationMap.set(e.id, e.locationId);
        }
      });
    }

    for (const recurrence of activeRecurrences) {
      try {
        const advanceResult = await claimAndAdvanceRecurrence(recurrence);

        if (!advanceResult) {
          continue;
        }

        let equipmentLocationId = recurrence.locationId;
        if (recurrence.equipmentId) {
          const locationFromEquipment = equipmentLocationMap.get(
            recurrence.equipmentId,
          );
          if (locationFromEquipment) {
            equipmentLocationId = locationFromEquipment;
          }
        }

        const { checklistItems, mediaIds, ...pinData } = buildNewPinData(
          recurrence,
          equipmentLocationId ?? null,
          tenant.timezone,
        );

        const formFields = recurrence.formFields.map((f) => ({
          name: f.name,
          position: f.position,
          required: f.required,
        }));

        const newPin = await createRecurringChildPin(pinData, {
          mediaIds,
          checklistItems,
          formFields,
        });

        const initialMembers = [newPin.reportedById, newPin.assigneeId].filter(
          Boolean,
        ) as string[];

        await getOrCreatePinChannel({
          pinId: newPin.id,
          creatorId: initialMembers.length ? initialMembers[0] : Source.SYSTEM,
          memberIds: initialMembers,
          pinTitle: newPin.title,
          departmentColor: newPin.department?.color || undefined,
          departmentIcon: newPin.department?.icon || undefined,
        }).catch((error) => {
          log.error(
            { err: error },
            "Error creating recurring pin chat channel",
          );
        });

        await setupRecurringChildFollowers(
          newPin,
          recurrence.followers,
          recurrence.reportedById,
        );

        const shouldExcludeCreator = newPin.reportedById !== newPin.assigneeId;
        const scheduledTime = recurrence.timeOfDay || "09:00";

        createdPinsForGrouping.push({
          newPin,
          recurrence,
          shouldExcludeCreator,
          scheduledTime,
        });

        pinsCreated.push({
          pinId: newPin.id,
          pinTitle: newPin.title,
          recurrenceId: recurrence.id,
          frequency: recurrence.frequency,
          assigneeId: newPin.assigneeId,
          departmentId: newPin.departmentId,
          dueDateTime: newPin.dueDateTime,
          nextOccurrence: advanceResult.nextOccurrence,
          deactivated: advanceResult.deactivated,
        });
      } catch (error: unknown) {
        const message =
          error instanceof Error ? error.message : "Unknown error";
        log.error(
          { recurrenceId: recurrence.id, error: message },
          "Error processing recurrence",
        );
        errors.push({
          recurrenceId: recurrence.id,
          error: message,
        });
      }
    }

    let notificationsQueued = 0;

    if (createdPinsForGrouping.length > 0) {
      try {
        const pinAssignedNotifications = createdPinsForGrouping.map((pin) => {
          const type = pin.newPin.assigneeId
            ? ("PIN_ASSIGNED_TO_INDIVIDUAL" as const)
            : ("PIN_ASSIGNED_TO_DEPARTMENT" as const);
          return {
            type,
            data: {
              pinId: pin.newPin.id,
              actionByUser: pin.newPin.reportedBy,
              excludeIds:
                pin.shouldExcludeCreator && pin.newPin.reportedById
                  ? [pin.newPin.reportedById]
                  : [],
            },
            scheduledTime: pin.scheduledTime,
          };
        });

        await sendGroupedRecurringNotifications(pinAssignedNotifications);

        notificationsQueued = pinAssignedNotifications.length;
      } catch (notificationError: unknown) {
        const msg =
          notificationError instanceof Error
            ? notificationError.message
            : "Unknown error";
        log.error({ error: msg }, "Failed to send grouped notifications");
      }
    }

    return {
      tenantId: tenant.id,
      tenantName: tenant.name,
      recurrencesFound: activeRecurrences.length,
      pinsCreated,
      errors,
      notificationsQueued,
      processingTimeMs: Date.now() - startTime,
    };
  };
