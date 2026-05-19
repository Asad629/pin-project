import { validate } from "@/middleware/validate";
import { authenticate } from "@/middleware/withAuth";
import { asyncHandler } from "@/utils/asyncHandler";
import Boom from "@hapi/boom";
import {
  createMediaRecordsRequestSchema,
  deleteMediaRequestSchema,
  mediaPresignedUrlsRequestSchema,
} from "@pin/contracts/media";
import prisma from "@pin/database";
import express from "express";
import {
  generatePresignedUrl,
  getMediaReadUrl,
  validateUploadedMediaBatch,
} from "./media-utils";
const router = express.Router();

router
  .get(
    "/by-user/:userId",
    authenticate,
    asyncHandler(async (req, res) => {
      const { userId } = req.params;
      if (
        userId !== req.user!.id &&
        !req.permissions?.includes("users.write")
      ) {
        throw Boom.forbidden("Insufficient media access");
      }
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;

      const whereClause = {
        uploadedById: userId,
      };

      const [media, totalCount] = await Promise.all([
        prisma.media.findMany({
          where: whereClause,
          include: {
            uploadedBy: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                profilePicture: true,
              },
            },
            pins: {
              select: {
                id: true,
                title: true,
                status: true,
              },
              take: 1,
            },
            equipment: {
              select: {
                id: true,
                name: true,
                serialNumber: true,
              },
              take: 1,
            },
            locations: {
              select: {
                id: true,
                name: true,
              },
              take: 1,
            },
            inventory: {
              select: {
                id: true,
                name: true,
              },
              take: 1,
            },
            notes: {
              select: {
                id: true,
              },
              take: 1,
            },
            completions: {
              select: {
                id: true,
                pinId: true,
              },
              take: 1,
            },
          },
          orderBy: {
            uploadedAt: "desc",
          },
          take: limit,
          skip: offset,
        }),
        prisma.media.count({ where: whereClause }),
      ]);

      const mediaWithEntity = media.map((m) => {
        let entityType = null;
        let entityId = null;
        let entityName = null;

        if (m.pins.length > 0) {
          entityType = "pin";
          entityId = m.pins[0].id;
          entityName = m.pins[0].title;
        } else if (m.equipment.length > 0) {
          entityType = "equipment";
          entityId = m.equipment[0].id;
          entityName = m.equipment[0].name;
        } else if (m.locations.length > 0) {
          entityType = "location";
          entityId = m.locations[0].id;
          entityName = m.locations[0].name;
        } else if (m.inventory.length > 0) {
          entityType = "inventory";
          entityId = m.inventory[0].id;
          entityName = m.inventory[0].name;
        } else if (m.notes.length > 0) {
          entityType = "note";
          entityId = m.notes[0].id;
        } else if (m.completions.length > 0) {
          entityType = "completion";
          entityId = m.completions[0].pinId;
        }

        return {
          id: m.id,
          url: m.url,
          fileName: m.fileName,
          fileSize: m.fileSize,
          mimeType: m.mimeType,
          uploadedAt: m.uploadedAt,
          uploadedBy: m.uploadedBy,
          entityType,
          entityId,
          entityName,
        };
      });

      res.json({ data: mediaWithEntity, meta: { totalCount } });
    }),
  )
  .post(
    "/presigned-urls",
    authenticate,
    validate({
      body: mediaPresignedUrlsRequestSchema,
    }),
    asyncHandler(async (req, res) => {
      const { files } = req.body;

      const results = await Promise.all(
        files.map((f: { filename: string; contentType: string }) =>
          generatePresignedUrl(f.filename, f.contentType),
        ),
      );

      res.json({ data: results });
    }),
  )
  .post(
    "/",
    validate({
      body: createMediaRecordsRequestSchema,
    }),
    authenticate,
    asyncHandler(async (req, res) => {
      const { media } = req.body;
      const uploadedById = req.user?.id;

      if (!uploadedById) {
        throw Boom.unauthorized("User not authenticated");
      }

      await validateUploadedMediaBatch(
        media.map((m: { key: string; mimeType: string }) => ({
          key: m.key,
          mimeType: m.mimeType,
        })),
      );

      const mediaRecords = await prisma.media.createManyAndReturn({
        data: media.map(
          (m: {
            key: string;
            fileName: string;
            fileSize: number;
            mimeType: string;
          }) => ({
            url: getMediaReadUrl(m.key),
            key: m.key,
            fileName: m.fileName,
            fileSize: m.fileSize,
            mimeType: m.mimeType,
            uploadedById,
          }),
        ),
        skipDuplicates: true,
      });

      res.status(201).json({ data: mediaRecords });
    }),
  )
  .delete(
    "/",
    validate({
      body: deleteMediaRequestSchema,
    }),
    authenticate,
    asyncHandler(async (req, res) => {
      const { urls } = req.body;

      const mediaToDelete = await prisma.media.findMany({
        where: {
          url: { in: urls },
          uploadedById: req.user!.id,
        },
        select: { id: true },
      });

      const result = await prisma.media.updateMany({
        where: {
          id: { in: mediaToDelete.map((item) => item.id) },
        },
        data: { deletedAt: new Date() },
      });

      res.json({
        data: {
          message: `${result.count} media record(s) deleted successfully`,
        },
      });
    }),
  );

export default router;
