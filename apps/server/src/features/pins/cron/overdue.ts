import { getTenant } from "@/lib/tenantContext";
import prisma from "@pin/database";

import { sendGroupedOverdueNotification } from "@/features/notifications/service";
import { CANCELLED } from "@/features/pins/constants/pinConstants";
import { log } from "@/middleware/logger";
import type {
  OverdueError,
  OverduePinDetail,
  TenantOverdueResult,
} from "./overdue.types";

export const checkOverduePins = async (): Promise<TenantOverdueResult> => {
  const tenant = getTenant();
  const startTime = Date.now();
  const now = new Date();

  const pinsNotified: OverduePinDetail[] = [];
  const errors: OverdueError[] = [];

  const overduePins = await prisma.pin.findMany({
    where: {
      dueDateTime: { lt: now },
      completion: null,
      status: { not: CANCELLED },
      deletedAt: null,
    },
    select: {
      id: true,
      title: true,
      dueDateTime: true,
      assigneeId: true,
      departmentId: true,
      department: {
        select: {
          users: {
            where: {
              role: { notifyDepartmentPins: true },
              deletedAt: null,
            },
            select: { id: true },
          },
        },
      },
    },
  });

  if (overduePins.length === 0) {
    return {
      tenantId: tenant.id,
      tenantName: tenant.name,
      pinsFound: 0,
      usersNotified: 0,
      pinsNotified: [],
      errors: [],
      processingTimeMs: Date.now() - startTime,
    };
  }

  await prisma.pin.updateMany({
    where: {
      id: { in: overduePins.map((p) => p.id) },
      historicallyOverdue: false,
    },
    data: { historicallyOverdue: true },
  });

  const userPinMap = new Map<string, string[]>();

  for (const pin of overduePins) {
    const recipientIds: string[] = [];

    if (pin.assigneeId) {
      recipientIds.push(pin.assigneeId);
    } else if (pin.department?.users) {
      for (const u of pin.department.users) {
        recipientIds.push(u.id);
      }
    }

    for (const userId of recipientIds) {
      if (!userPinMap.has(userId)) userPinMap.set(userId, []);
      userPinMap.get(userId)!.push(pin.id);
    }

    pinsNotified.push({
      pinId: pin.id,
      pinTitle: pin.title,
      dueDateTime: pin.dueDateTime,
      assigneeId: pin.assigneeId,
      departmentId: pin.departmentId,
      notificationSent: recipientIds.length > 0,
    });
  }

  let usersNotified = 0;
  try {
    usersNotified = await sendGroupedOverdueNotification(userPinMap);
  } catch (error: any) {
    log.error({ err: error }, "Error sending grouped overdue notifications");
    errors.push({
      pinId: "grouped",
      error: error.message,
    });
  }

  return {
    tenantId: tenant.id,
    tenantName: tenant.name,
    pinsFound: overduePins.length,
    usersNotified,
    pinsNotified,
    errors,
    processingTimeMs: Date.now() - startTime,
  };
};
