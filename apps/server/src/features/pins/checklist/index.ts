import {
  PinLogAction,
  pinLogService,
} from "@/features/pins/logs/PinLogService";
import { sendPinLogChatMessage } from "@/features/pins/logs/sendPinLogChatMessage";
import { updateSeriesTemplate } from "@/features/series/series-management";
import { getTenantId } from "@/lib/tenantContext";
import { log } from "@/middleware/logger";
import { validate } from "@/middleware/validate";
import { authenticate, requirePermission } from "@/middleware/withAuth";
import { asyncHandler } from "@/utils/asyncHandler";
import { getFullName } from "@/utils/name";
import Boom from "@hapi/boom";
import {
  bulkUpdateChecklistRequestSchema,
  createChecklistItemRequestSchema,
  updateChecklistItemRequestSchema,
} from "@pin/contracts/pins";
import prisma from "@pin/database";
import express from "express";

const router = express.Router();

router
  .post(
    "/",
    validate({
      body: createChecklistItemRequestSchema,
    }),
    authenticate,
    requirePermission("pins.write"),
    asyncHandler(async (req, res) => {
      const { pinId, text, position } = req.body;
      const user = req.user!;

      const newItem = await prisma.checklistItem.create({
        data: {
          pinId,
          text,
          position,
          modifiedBy: user.id,
          tenantId: getTenantId(),
        },
      });

      await pinLogService.logAction({
        pinId,
        action: PinLogAction.CHECKLIST_ITEM_ADDED,
        performedById: user.id,
        isSystemAction: false,
        checklistItemId: newItem.id,
        checklistItemText: newItem.text,
      });

      const performer = await prisma.user.findFirst({
        where: { id: user.id },
        select: { firstName: true, lastName: true },
      });

      sendPinLogChatMessage({
        pinId,
        action: PinLogAction.CHECKLIST_ITEM_ADDED,
        performerId: user.id,
        performerName: performer ? getFullName(performer) : "Unknown",
        isSystemAction: false,
        checklistItemText: newItem.text,
      });

      res.status(201).json({ data: newItem });
    }),
  )
  .put(
    "/:id",
    validate({
      body: updateChecklistItemRequestSchema,
    }),
    authenticate,
    requirePermission("pins.write"),
    asyncHandler(async (req, res) => {
      const { id } = req.params;
      const user = req.user!;

      const originalItem = await prisma.checklistItem.findFirst({
        where: { id },
      });

      if (!originalItem) {
        throw Boom.notFound("Checklist item not found");
      }

      const updatedItem = await prisma.checklistItem.update({
        where: { id },
        data: {
          ...req.body,
          modifiedBy: user.id,
        },
      });

      const hasChanges =
        updatedItem.text !== originalItem.text ||
        updatedItem.done !== originalItem.done;

      if (hasChanges) {
        await pinLogService.logAction({
          pinId: updatedItem.pinId,
          action: PinLogAction.CHECKLIST_ITEM_UPDATED,
          performedById: user.id,
          isSystemAction: false,
          checklistItemId: id,
          checklistItemText: updatedItem.text,
          checklistItemDone: updatedItem.done,
        });
      }

      res.json({ data: updatedItem });
    }),
  )
  .put(
    "/bulk/:pinId",
    validate({
      body: bulkUpdateChecklistRequestSchema,
    }),
    authenticate,
    requirePermission("pins.write"),
    asyncHandler(async (req, res) => {
      const { pinId } = req.params;
      const user = req.user!;
      const { create, update, delete: deleteIds, updateScope } = req.body;

      await prisma.$transaction(async (tx) => {
        if (deleteIds.length > 0) {
          const deletedItems = await tx.checklistItem.findMany({
            where: { id: { in: deleteIds }, pinId },
          });

          await tx.checklistItem.deleteMany({
            where: { id: { in: deleteIds }, pinId },
          });

          for (const item of deletedItems) {
            await pinLogService.logAction({
              pinId,
              action: PinLogAction.CHECKLIST_ITEM_REMOVED,
              performedById: user.id,
              isSystemAction: false,
              checklistItemId: item.id,
              checklistItemText: item.text,
              checklistItemDone: item.done,
            });
          }
        }

        for (const item of create) {
          const newItem = await tx.checklistItem.create({
            data: {
              pinId,
              text: item.text,
              position: item.position,
              modifiedBy: user.id,
              tenantId: getTenantId(),
            },
          });

          await pinLogService.logAction({
            pinId,
            action: PinLogAction.CHECKLIST_ITEM_ADDED,
            performedById: user.id,
            isSystemAction: false,
            checklistItemId: newItem.id,
            checklistItemText: newItem.text,
          });
        }

        for (const item of update) {
          const original = await tx.checklistItem.findFirst({
            where: { id: item.id },
          });
          if (!original) continue;

          const { id: itemId, ...updateData } = item;
          await tx.checklistItem.update({
            where: { id: itemId },
            data: { ...updateData, modifiedBy: user.id },
          });

          if (
            (item.text !== undefined && item.text !== original.text) ||
            (item.position !== undefined && item.position !== original.position)
          ) {
            await pinLogService.logAction({
              pinId,
              action: PinLogAction.CHECKLIST_ITEM_UPDATED,
              performedById: user.id,
              isSystemAction: false,
              checklistItemId: itemId,
              checklistItemText: item.text ?? original.text,
            });
          }
        }
      });

      const items = await prisma.checklistItem.findMany({
        where: { pinId },
        orderBy: { position: "asc" },
      });

      if (updateScope === "this_and_future") {
        const pin = await prisma.pin.findFirst({
          where: { id: pinId },
          select: { recurrenceId: true },
        });
        if (pin?.recurrenceId) {
          try {
            await updateSeriesTemplate(pin.recurrenceId, {
              checklistItems: items.map((i) => i.text),
            });
          } catch (error) {
            log.error(
              { err: error },
              "Error propagating checklist to series template",
            );
          }
        }
      }

      res.json({ data: items });
    }),
  )
  .delete(
    "/:id",
    authenticate,
    requirePermission("pins.write"),
    asyncHandler(async (req, res) => {
      const { id } = req.params;
      const user = req.user!;

      const deletedItem = await prisma.checklistItem.delete({
        where: { id },
      });

      await pinLogService.logAction({
        pinId: deletedItem.pinId,
        action: PinLogAction.CHECKLIST_ITEM_REMOVED,
        performedById: user.id,
        isSystemAction: false,
        checklistItemId: id,
        checklistItemText: deletedItem.text,
        checklistItemDone: deletedItem.done,
      });

      const performer = await prisma.user.findFirst({
        where: { id: user.id },
        select: { firstName: true, lastName: true },
      });

      sendPinLogChatMessage({
        pinId: deletedItem.pinId,
        action: PinLogAction.CHECKLIST_ITEM_REMOVED,
        performerId: user.id,
        performerName: performer ? getFullName(performer) : "Unknown",
        isSystemAction: false,
        checklistItemText: deletedItem.text,
        checklistItemDone: deletedItem.done,
      });

      res.status(204).send();
    }),
  );

export default router;
