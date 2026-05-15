import {
  PinLogAction,
  pinLogService,
} from "@/features/pins/logs/PinLogService";
import { sendPinLogChatMessage } from "@/features/pins/logs/sendPinLogChatMessage";
import { getTenantId } from "@/lib/tenantContext";
import { validate } from "@/middleware/validate";
import { authenticate, requirePermission } from "@/middleware/withAuth";
import { asyncHandler } from "@/utils/asyncHandler";
import { getPerformerName } from "@/utils/name";
import Boom from "@hapi/boom";
import {
  batchFormFieldsRequestSchema,
  createFormFieldRequestSchema,
  submitFormFieldValuesRequestSchema,
  updateFormFieldRequestSchema,
} from "@pin/contracts/pins";
import prisma from "@pin/database";
import express from "express";

const router = express.Router();

router
  .post(
    "/",
    validate({
      body: createFormFieldRequestSchema,
    }),
    authenticate,
    requirePermission("pins.write"),
    asyncHandler(async (req, res) => {
      const { pinId, name, position, required } = req.body;
      const user = req.user!;

      const newField = await prisma.formField.create({
        data: {
          pinId,
          name,
          position,
          required: required ?? false,
          modifiedBy: user.id,
          tenantId: getTenantId(),
        },
      });

      await pinLogService.logAction({
        pinId,
        action: PinLogAction.FORM_FIELD_ADDED,
        performedById: user.id,
        isSystemAction: false,
        metadata: {
          formFieldId: newField.id,
          formFieldName: newField.name,
          formFieldRequired: newField.required,
        },
      });

      const performerName = await getPerformerName(user.id);
      sendPinLogChatMessage({
        pinId,
        action: PinLogAction.FORM_FIELD_ADDED,
        performerId: user.id,
        performerName,
        isSystemAction: false,
      });

      res.status(201).json({ data: newField });
    }),
  )
  .put(
    "/:id",
    validate({
      body: updateFormFieldRequestSchema,
    }),
    authenticate,
    requirePermission("pins.write"),
    asyncHandler(async (req, res) => {
      const { id } = req.params;
      const user = req.user!;

      const originalField = await prisma.formField.findFirst({
        where: { id },
      });

      if (!originalField) {
        throw Boom.notFound("Form field not found");
      }

      const updatedField = await prisma.formField.update({
        where: { id },
        data: {
          ...req.body,
          modifiedBy: user.id,
        },
      });

      res.json({ data: updatedField });
    }),
  )
  .delete(
    "/:id",
    authenticate,
    requirePermission("pins.write"),
    asyncHandler(async (req, res) => {
      const { id } = req.params;
      const user = req.user!;

      const deletedField = await prisma.formField.delete({
        where: { id },
      });

      await pinLogService.logAction({
        pinId: deletedField.pinId,
        action: PinLogAction.FORM_FIELD_DELETED,
        performedById: user.id,
        isSystemAction: false,
        metadata: {
          formFieldId: deletedField.id,
          formFieldName: deletedField.name,
          formFieldRequired: deletedField.required,
        },
      });

      const performerName = await getPerformerName(user.id);
      sendPinLogChatMessage({
        pinId: deletedField.pinId,
        action: PinLogAction.FORM_FIELD_DELETED,
        performerId: user.id,
        performerName,
        isSystemAction: false,
      });

      res.json({ data: deletedField });
    }),
  )
  .put(
    "/batch/:pinId",
    validate({
      body: batchFormFieldsRequestSchema,
    }),
    authenticate,
    requirePermission("pins.write"),
    asyncHandler(async (req, res) => {
      const { pinId } = req.params;
      const { fields } = req.body;
      const user = req.user!;

      const existingFields = await prisma.formField.findMany({
        where: { pinId },
      });

      const existingIds = new Set(existingFields.map((f) => f.id));
      const incomingIds = new Set(
        fields.filter((f: any) => f.id).map((f: any) => f.id),
      );

      const toDelete = existingFields.filter((f) => !incomingIds.has(f.id));
      for (const field of toDelete) {
        await prisma.formField.delete({ where: { id: field.id } });

        await pinLogService.logAction({
          pinId,
          action: PinLogAction.FORM_FIELD_DELETED,
          performedById: user.id,
          isSystemAction: false,
          metadata: {
            formFieldId: field.id,
            formFieldName: field.name,
            formFieldRequired: field.required,
          },
        });
      }

      const existingFieldsMap = new Map(existingFields.map((f) => [f.id, f]));

      const results = [];
      for (const field of fields) {
        if (field.id && existingIds.has(field.id)) {
          const existingField = existingFieldsMap.get(field.id);
          const newName = field.name.trim();
          const newRequired = field.required ?? false;

          const updated = await prisma.formField.update({
            where: { id: field.id },
            data: {
              name: newName,
              position: field.position,
              required: newRequired,
              modifiedBy: user.id,
            },
          });
          results.push(updated);

          if (
            existingField &&
            (existingField.name !== newName ||
              existingField.required !== newRequired)
          ) {
            await pinLogService.logAction({
              pinId,
              action: PinLogAction.FORM_FIELD_UPDATED,
              performedById: user.id,
              isSystemAction: false,
              metadata: {
                formFieldId: field.id,
                oldName: existingField.name,
                newName: newName,
                oldRequired: existingField.required,
                newRequired: newRequired,
              },
            });
          }
        } else {
          const created = await prisma.formField.create({
            data: {
              pinId,
              name: field.name,
              position: field.position,
              required: field.required ?? false,
              modifiedBy: user.id,
              tenantId: getTenantId(),
            },
          });
          results.push(created);

          await pinLogService.logAction({
            pinId,
            action: PinLogAction.FORM_FIELD_ADDED,
            performedById: user.id,
            isSystemAction: false,
            metadata: {
              formFieldId: created.id,
              formFieldName: created.name,
              formFieldRequired: created.required,
            },
          });
        }
      }

      res.json({ data: results });
    }),
  )
  .post(
    "/values/:pinId",
    validate({
      body: submitFormFieldValuesRequestSchema,
    }),
    authenticate,
    requirePermission("pins.write"),
    asyncHandler(async (req, res) => {
      const { pinId } = req.params;
      const { values } = req.body;
      const user = req.user!;

      const existingValues = await prisma.formFieldValue.findMany({
        where: {
          formField: { pinId },
        },
        include: { formField: true },
      });

      const existingValueMap = new Map(
        existingValues.map((v) => [v.formFieldId, v]),
      );

      const isEdit = existingValues.length > 0;
      const changes: Array<{
        fieldName: string;
        oldValue?: string;
        newValue: string;
      }> = [];

      const formFields = await prisma.formField.findMany({
        where: { pinId },
      });
      const fieldMap = new Map(formFields.map((f) => [f.id, f]));

      const results = [];
      for (const { formFieldId, value } of values) {
        const field = fieldMap.get(formFieldId);
        const existing = existingValueMap.get(formFieldId);
        const trimmedValue = value.trim();

        if (existing) {
          if (trimmedValue === "") {
            if (existing.value !== "") {
              changes.push({
                fieldName: field?.name || "Unknown",
                oldValue: existing.value,
                newValue: "(cleared)",
              });
            }
            await prisma.formFieldValue.delete({
              where: { id: existing.id },
            });
          } else {
            if (existing.value !== trimmedValue) {
              changes.push({
                fieldName: field?.name || "Unknown",
                oldValue: existing.value,
                newValue: trimmedValue,
              });
            }
            const updated = await prisma.formFieldValue.update({
              where: { id: existing.id },
              data: { value: trimmedValue },
            });
            results.push(updated);
          }
        } else if (trimmedValue !== "") {
          const created = await prisma.formFieldValue.create({
            data: {
              formFieldId,
              value: trimmedValue,
              filledById: user.id,
              tenantId: getTenantId(),
            },
          });
          results.push(created);

          changes.push({
            fieldName: field?.name || "Unknown",
            oldValue: isEdit ? "(new)" : undefined,
            newValue: trimmedValue,
          });
        }
      }

      if (isEdit && changes.length > 0) {
        await pinLogService.logAction({
          pinId,
          action: PinLogAction.FORM_EDITED,
          performedById: user.id,
          isSystemAction: false,
          metadata: {
            changes,
          },
        });

        const performerName = await getPerformerName(user.id);
        sendPinLogChatMessage({
          pinId,
          action: PinLogAction.FORM_EDITED,
          performerId: user.id,
          performerName,
          isSystemAction: false,
        });
      } else if (!isEdit && results.length > 0) {
        const formData = values
          .filter(({ value }: { value: string }) => value.trim() !== "")
          .map(
            ({
              formFieldId,
              value,
            }: {
              formFieldId: string;
              value: string;
            }) => ({
              fieldName: fieldMap.get(formFieldId)?.name || "Unknown",
              value: value.trim(),
              required: fieldMap.get(formFieldId)?.required || false,
            }),
          );

        if (formData.length > 0) {
          await pinLogService.logAction({
            pinId,
            action: PinLogAction.FORM_COMPLETED,
            performedById: user.id,
            isSystemAction: false,
            metadata: {
              formData,
            },
          });

          const performerName = await getPerformerName(user.id);
          sendPinLogChatMessage({
            pinId,
            action: PinLogAction.FORM_COMPLETED,
            performerId: user.id,
            performerName,
            isSystemAction: false,
          });
        }
      }

      res.json({ data: results });
    }),
  );

export default router;
