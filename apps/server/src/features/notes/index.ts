import { getTenantId } from "@/lib/tenantContext";
import { validate } from "@/middleware/validate";
import { authenticate, requirePermission } from "@/middleware/withAuth";
import { asyncHandler } from "@/utils/asyncHandler";
import { mediaWithUploader, userWithDepartments } from "@/utils/commonIncludes";
import { assertTenantRecordsExist } from "@/utils/security";
import Boom from "@hapi/boom";
import {
  createNoteRequestSchema,
  deleteNoteParamsSchema,
  noteParamsSchema,
} from "@pin/contracts/notes";
import prisma from "@pin/database";
import express from "express";

type EntityType = "equipment" | "inventory" | "location";

interface EntityConfig {
  idField: "equipmentId" | "inventoryId" | "locationId";
  model: "equipment" | "inventory" | "locations";
  label: string;
  readPermission: "equipment.read" | "inventory.read" | "locations.read";
  writePermission: "equipment.write" | "inventory.write" | "locations.write";
}

const ENTITY_CONFIG: Record<EntityType, EntityConfig> = {
  equipment: {
    idField: "equipmentId",
    model: "equipment",
    label: "Equipment",
    readPermission: "equipment.read",
    writePermission: "equipment.write",
  },
  inventory: {
    idField: "inventoryId",
    model: "inventory",
    label: "Inventory",
    readPermission: "inventory.read",
    writePermission: "inventory.write",
  },
  location: {
    idField: "locationId",
    model: "locations",
    label: "Location",
    readPermission: "locations.read",
    writePermission: "locations.write",
  },
};

const noteIncludes = {
  user: userWithDepartments,
  media: mediaWithUploader,
  mentions: {
    include: {
      mentionedUser: userWithDepartments,
    },
  },
};

function createNotesRouter(entityType: EntityType) {
  const router = express.Router();
  const config = ENTITY_CONFIG[entityType];

  router
    .get(
      "/:id/notes",
      authenticate,
      requirePermission(config.readPermission),
      asyncHandler(async (req, res) => {
        const { id } = req.params;

        const notes = await prisma.note.findMany({
          where: { [config.idField]: id },
          orderBy: { createdAt: "desc" },
          include: noteIncludes,
        });

        res.json({ data: notes });
      }),
    )
    .post(
      "/:id/notes",
      validate({
        body: createNoteRequestSchema,
        params: noteParamsSchema,
      }),
      authenticate,
      requirePermission(config.writePermission),
      asyncHandler(async (req, res) => {
        const { id } = req.params;
        const { content, mediaIds, mentionedUserIds } = req.body;
        const userId = req.user!.id;

        const entity = await (prisma[config.model] as any).findFirst({
          where: { id },
        });

        if (!entity) {
          throw Boom.notFound(`${config.label} not found`);
        }

        await assertTenantRecordsExist("media", mediaIds, "media");
        await assertTenantRecordsExist(
          "user",
          mentionedUserIds ?? [],
          "mentioned users",
          { deletedAt: null },
        );

        const tenantId = getTenantId();
        const newNote = await prisma.note.create({
          data: {
            [config.idField]: id,
            content,
            userId,
            tenantId,
            media:
              mediaIds.length > 0
                ? { connect: mediaIds.map((mid: string) => ({ id: mid })) }
                : undefined,
            mentions: mentionedUserIds
              ? {
                  create: mentionedUserIds.map((mentionedUserId: string) => ({
                    mentionedUserId,
                    tenantId,
                  })),
                }
              : undefined,
          },
          include: {
            user: userWithDepartments,
            media: mediaWithUploader,
            mentions: {
              include: {
                mentionedUser: true,
              },
            },
          },
        });

        res.status(201).json({ data: newNote });
      }),
    )
    .delete(
      "/:id/notes/:noteId",
      validate({
        params: deleteNoteParamsSchema,
      }),
      authenticate,
      requirePermission(config.writePermission),
      asyncHandler(async (req, res) => {
        const { id, noteId } = req.params;

        const note = await prisma.note.findFirst({
          where: { id: noteId },
          include: {
            media: { where: { deletedAt: null }, select: { id: true } },
          },
        });

        if (!note || (note as any)[config.idField] !== id) {
          throw Boom.notFound("Note not found");
        }

        const mediaIds = note.media.map((m) => m.id);
        const deletedAt = new Date();

        await prisma.$transaction([
          prisma.note.update({
            where: { id: noteId },
            data: { deleted: true, deletedAt },
          }),
          ...(mediaIds.length > 0
            ? [
                prisma.media.updateMany({
                  where: { id: { in: mediaIds } },
                  data: { deletedAt },
                }),
              ]
            : []),
        ]);

        res.status(204).send();
      }),
    );

  return router;
}

export default createNotesRouter;
