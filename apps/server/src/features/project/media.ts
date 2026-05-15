import { validate } from "@/middleware/validate";
import { authenticate } from "@/middleware/withAuth";
import { asyncHandler } from "@/utils/asyncHandler";
import { mediaWithUploader } from "@/utils/commonIncludes";
import { assertTenantRecordsExist } from "@/utils/security";
import { mediaOperationSchema } from "@pin/contracts/common";
import prisma from "@pin/database";
import express from "express";
import { assertProjectAccess } from "./services/access";

const router = express.Router({ mergeParams: true });

router.get(
  "/",
  authenticate,
  asyncHandler(async (req, res) => {
    const { projectId } = req.params as { projectId: string };
    await assertProjectAccess(projectId, req.user!.id);

    const projectMedia = await prisma.media.findMany({
      where: { projects: { some: { id: projectId } } },
      include: mediaWithUploader.include,
      orderBy: mediaWithUploader.orderBy,
    });

    const projectPinsMedia = await prisma.media.findMany({
      where: { pins: { some: { projects: { some: { id: projectId } } } } },
      include: mediaWithUploader.include,
      orderBy: mediaWithUploader.orderBy,
    });

    const mediaMap = new Map<string, unknown>();
    projectPinsMedia.forEach((m) =>
      mediaMap.set(m.id, { ...m, source: "pin" }),
    );
    projectMedia.forEach((m) =>
      mediaMap.set(m.id, { ...m, projectId, source: "project" }),
    );

    res.json({ data: Array.from(mediaMap.values()) });
  }),
);

router.put(
  "/",
  validate({
    body: mediaOperationSchema,
  }),
  authenticate,
  asyncHandler(async (req, res) => {
    const { projectId } = req.params as { projectId: string };
    const { operation, mediaIds } = req.body;
    const userId = req.user!.id;

    await assertProjectAccess(projectId, userId);
    await assertTenantRecordsExist("media", mediaIds, "media");

    const mediaUpdate =
      operation === "add"
        ? { connect: mediaIds.map((id: string) => ({ id })) }
        : { disconnect: mediaIds.map((id: string) => ({ id })) };

    await prisma.project.update({
      where: { id: projectId },
      data: { media: mediaUpdate },
    });

    res.status(204).send();
  }),
);

export default router;
