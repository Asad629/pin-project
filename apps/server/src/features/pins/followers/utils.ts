import { syncPinChat } from "@/features/chat/streamClient";
import { send } from "@/features/notifications/service";
import {
  PinLogAction,
  pinLogService,
} from "@/features/pins/logs/PinLogService";
import { sendPinLogChatMessage } from "@/features/pins/logs/sendPinLogChatMessage";
import { updateSeriesTemplate } from "@/features/series/series-management";
import { getTenantId } from "@/lib/tenantContext";
import { log } from "@/middleware/logger";
import IUserToken from "@/types/IUserToken";
import { getFullName } from "@/utils/name";
import Boom from "@hapi/boom";
import prisma from "@pin/database";
import { NotificationType } from "@pin/database/generated/client";

export const getLocationBasedFollowerIds = async (
  locationId: string,
): Promise<string[]> => {
  const autoFollows = await prisma.userAutoFollowLocation.findMany({
    where: {
      locationId,
      user: { deletedAt: null },
    },
    select: { userId: true },
  });

  return autoFollows.map((af) => af.userId);
};

export const updateFollowers = async (
  pinId: string,
  newFollowerIds: string[],
  currentUser: IUserToken,
  updateScope?: "this_instance" | "this_and_future" | boolean,
) => {
  const isSystemAction = typeof updateScope === "boolean" ? updateScope : false;

  const result = await prisma.$transaction(async (tx) => {
    const pin = await tx.pin.findFirst({
      where: { id: pinId, deletedAt: null },
      include: {
        followers: { select: { id: true, firstName: true, lastName: true } },
      },
    });

    if (!pin) {
      throw Boom.notFound("Pin not found");
    }

    const currentFollowerIds = pin.followers.map((f) => f.id);
    const addedIds = newFollowerIds.filter(
      (id) => !currentFollowerIds.includes(id),
    );
    const removedIds = currentFollowerIds.filter(
      (id) => !newFollowerIds.includes(id),
    );

    const updatedPin = await tx.pin.update({
      where: { id: pinId, deletedAt: null },
      data: {
        followers: { set: newFollowerIds.map((id) => ({ id })) },
      },
      include: {
        followers: {
          include: { departments: true },
        },
      },
    });

    const [addedUsers, removedUsers, currentUserData] = await Promise.all([
      addedIds.length > 0
        ? tx.user.findMany({
            where: { id: { in: addedIds } },
            select: { id: true, firstName: true, lastName: true },
          })
        : [],
      removedIds.length > 0
        ? tx.user.findMany({
            where: { id: { in: removedIds } },
            select: { id: true, firstName: true, lastName: true },
          })
        : [],
      tx.user.findFirst({
        where: { id: currentUser.id },
        include: { departments: true },
      }),
    ]);

    return {
      updatedPin,
      addedUsers,
      removedUsers,
      currentUserData,
      addedCount: addedIds.length,
      removedCount: removedIds.length,
      recurrenceId: pin.recurrenceId,
    };
  });

  const logPromises: Promise<any>[] = [];

  if (!isSystemAction) {
    const performerName = result.currentUserData
      ? getFullName(result.currentUserData)
      : "Unknown";

    if (result.addedUsers.length > 0) {
      const addedIds = result.addedUsers.map((e) => e.id);
      const isSelfAction =
        addedIds.length === 1 && addedIds[0] === currentUser.id;

      const action = isSelfAction
        ? PinLogAction.STARTED_FOLLOWING
        : PinLogAction.FOLLOWERS_ADDED;

      logPromises.push(
        pinLogService
          .logAction({
            pinId,
            action,
            performedById: currentUser.id,
            isSystemAction: false,
          })
          .then(async (logId) => {
            if (logId) {
              await prisma.pinLogFollower.createMany({
                data: addedIds.map((id) => ({
                  tenantId: getTenantId(),
                  pinLogId: logId,
                  userId: id,
                })),
              });
            }
          }),
      );

      sendPinLogChatMessage({
        pinId,
        action,
        performerId: currentUser.id,
        performerName,
        isSystemAction: false,
        followerNames: result.addedUsers.map((e) => getFullName(e)),
      });
    }

    if (result.removedUsers.length > 0) {
      const removedIds = result.removedUsers.map((e) => e.id);
      const isSelfAction =
        removedIds.length === 1 && removedIds[0] === currentUser.id;

      const action = isSelfAction
        ? PinLogAction.STOPPED_FOLLOWING
        : PinLogAction.FOLLOWERS_REMOVED;

      logPromises.push(
        pinLogService
          .logAction({
            pinId,
            action,
            performedById: currentUser.id,
            isSystemAction: false,
          })
          .then(async (logId) => {
            if (logId) {
              await prisma.pinLogFollower.createMany({
                data: removedIds.map((id) => ({
                  tenantId: getTenantId(),
                  pinLogId: logId,
                  userId: id,
                })),
              });
            }
          }),
      );

      sendPinLogChatMessage({
        pinId,
        action,
        performerId: currentUser.id,
        performerName,
        isSystemAction: false,
        followerNames: result.removedUsers.map((e) => getFullName(e)),
      });
    }
  }

  const followerIdsToNotify = isSystemAction
    ? []
    : result.addedUsers.filter((u) => u.id !== currentUser.id).map((u) => u.id);

  await Promise.all([
    Promise.allSettled(logPromises),
    followerIdsToNotify.length > 0
      ? send(NotificationType.FOLLOWER_ADDED, {
          pinId,
          recipientIds: followerIdsToNotify,
          actionByUser: result.currentUserData || undefined,
        })
      : Promise.resolve(),
  ]);

  try {
    await syncPinChat(pinId);
  } catch (chatSyncError) {
    log.error({ err: chatSyncError }, "Error syncing Stream Chat members");
  }

  if (updateScope === "this_and_future" && result.recurrenceId) {
    try {
      await updateSeriesTemplate(result.recurrenceId, {
        followerIds: newFollowerIds,
      });
    } catch (error) {
      log.error(
        { err: error },
        "Error propagating followers to series template",
      );
    }
  }

  return { updatedFollowers: result.updatedPin.followers };
};
