import { getTenantId } from "@/lib/tenantContext";
import { log } from "@/middleware/logger";
import { getFullName } from "@/utils/name";
import prisma from "@pin/database";
import type { Prisma } from "@pin/database/generated/client";
import { PinLogAction } from "@pin/database/generated/client";
import { sendPinLogChatMessage } from "./sendPinLogChatMessage";

export { PinLogAction };

export class PinLogService {
  async logAction(
    data: Omit<Prisma.PinLogUncheckedCreateInput, "tenantId">,
  ): Promise<string | null> {
    try {
      const log = await prisma.pinLog.create({
        data: { ...data, tenantId: getTenantId() },
      });
      return log.id;
    } catch (error) {
      log.error({ err: error }, "PinLogService error");
      return null;
    }
  }

  async autoLogChanges(
    pinId: string,
    oldPin: any,
    newPin: any,
    performedById?: string | null,
    isSystemAction: boolean = false,
    updateScope?: "this_instance" | "this_and_future",
    performerName?: string,
  ): Promise<void> {
    const scopeMetadata = updateScope ? { updateScope } : undefined;
    const actorName = performerName || "Unknown";
    const actorId = performedById || "";

    const logAndChat = async (
      action: PinLogAction,
      logExtra: Record<string, unknown>,
      chatExtra: Record<string, unknown> = {},
    ) => {
      await this.logAction({
        pinId,
        action,
        performedById: performedById ?? null,
        isSystemAction,
        assigneeIdAtTime: oldPin?.assigneeId,
        metadata: scopeMetadata,
        ...logExtra,
      } as Prisma.PinLogUncheckedCreateInput);

      if (actorId) {
        sendPinLogChatMessage({
          pinId,
          action,
          performerId: actorId,
          performerName: actorName,
          isSystemAction,
          ...chatExtra,
          metadata: scopeMetadata,
        } as Parameters<typeof sendPinLogChatMessage>[0]);
      }
    };

    if (
      newPin.assigneeId !== oldPin?.assigneeId ||
      newPin.departmentId !== oldPin?.departmentId
    ) {
      await logAndChat(
        PinLogAction.REASSIGNED,
        {
          oldAssigneeId: oldPin?.assigneeId,
          newAssigneeId: newPin.assigneeId,
          oldDepartmentId: oldPin?.departmentId,
          newDepartmentId: newPin.departmentId,
        },
        {
          oldAssigneeName: oldPin?.assignee
            ? getFullName(oldPin.assignee)
            : undefined,
          newAssigneeName: newPin.assignee
            ? getFullName(newPin.assignee)
            : undefined,
          oldDepartmentName: oldPin?.department?.name,
          newDepartmentName: newPin.department?.name,
          oldDepartmentColor: oldPin?.department?.color,
          newDepartmentColor: newPin.department?.color,
          oldAssigneeDepartmentColor: oldPin?.assignee?.department?.color,
          newAssigneeDepartmentColor: newPin.assignee?.department?.color,
          oldDepartmentIcon: oldPin?.department?.icon ?? undefined,
          newDepartmentIcon: newPin.department?.icon ?? undefined,
        },
      );
    }

    if (newPin.status && newPin.status !== oldPin?.status) {
      await logAndChat(
        PinLogAction.STATUS_CHANGED,
        { oldStatus: oldPin?.status, newStatus: newPin.status },
        { oldStatus: oldPin?.status, newStatus: newPin.status },
      );
    }

    if (
      (newPin.title && newPin.title !== oldPin?.title) ||
      (newPin.description !== undefined &&
        newPin.description !== oldPin?.description)
    ) {
      await logAndChat(
        PinLogAction.EDITED,
        {
          oldTitle: oldPin?.title,
          newTitle: newPin.title,
          oldDescription: oldPin?.description,
          newDescription: newPin.description,
        },
        {
          oldTitle: oldPin?.title,
          newTitle: newPin.title,
          oldDescription: oldPin?.description,
          newDescription: newPin.description,
        },
      );
    }

    if (
      newPin.locationId !== undefined &&
      newPin.locationId !== oldPin?.locationId
    ) {
      await logAndChat(
        PinLogAction.LOCATION_UPDATED,
        {
          oldLocationId: oldPin?.locationId,
          newLocationId: newPin.locationId,
        },
        {
          oldLocationName: oldPin?.location?.name,
          newLocationName: newPin.location?.name,
        },
      );
    }

    if (newPin.equipmentId !== oldPin?.equipmentId) {
      const action =
        !oldPin?.equipmentId && newPin.equipmentId
          ? PinLogAction.EQUIPMENT_LINKED
          : PinLogAction.EQUIPMENT_REMOVED;

      const equipmentName =
        action === PinLogAction.EQUIPMENT_LINKED
          ? newPin.equipment?.name
          : oldPin?.equipment?.name;

      await logAndChat(
        action,
        {
          oldEquipmentId: oldPin?.equipmentId,
          newEquipmentId: newPin.equipmentId,
        },
        { equipmentName },
      );
    }

    const oldDueDate = oldPin?.dueDateTime
      ? new Date(oldPin.dueDateTime).getTime()
      : null;
    const newDueDate = newPin.dueDateTime
      ? new Date(newPin.dueDateTime).getTime()
      : null;

    if (oldDueDate !== newDueDate) {
      await logAndChat(
        PinLogAction.DUE_DATE_UPDATED,
        {
          oldDueDateTime: oldPin?.dueDateTime,
          newDueDateTime: newPin.dueDateTime,
        },
        {
          oldDueDateTime: oldPin?.dueDateTime
            ? new Date(oldPin.dueDateTime).toISOString()
            : undefined,
          newDueDateTime: newPin.dueDateTime
            ? new Date(newPin.dueDateTime).toISOString()
            : undefined,
        },
      );
    }

    if (newPin.urgent !== undefined && newPin.urgent !== oldPin?.urgent) {
      const action = newPin.urgent
        ? PinLogAction.URGENT_ENABLED
        : PinLogAction.URGENT_DISABLED;

      await logAndChat(action, {});
    }
  }
}

export const pinLogService = new PinLogService();
