import { getTenant } from "@/lib/tenantContext";
import type { ImageBlockParam } from "@anthropic-ai/sdk/resources/messages";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import Boom from "@hapi/boom";
import { analyzePinImageRequestSchema } from "@pin/contracts/pins";
import prisma from "@pin/database";
import express from "express";

import { MEDIA_BUCKET, storageClient } from "@/config/storage";
import { validate } from "@/middleware/validate";
import { authenticate, requirePermission } from "@/middleware/withAuth";
import {
  buildImageAnalysisSystemPrompt,
  IMAGE_ANALYSIS_TOOL,
  IMAGE_ANALYSIS_USER_MESSAGE,
} from "@/prompts/imageAnalysis";
import { anthropicClient } from "@/utils/ai";
import { asyncHandler } from "@/utils/asyncHandler";

const AI_MODEL = "claude-haiku-4-5";
const MEDIA_KEY_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._/-]*$/;

const SUPPORTED_MEDIA_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
]);

type SupportedMediaType =
  | "image/jpeg"
  | "image/png"
  | "image/gif"
  | "image/webp";

function getSupportedMediaType(
  ...candidates: Array<string | null | undefined>
): SupportedMediaType {
  for (const candidate of candidates) {
    const mediaType = candidate?.split(";")[0]?.trim();
    if (mediaType && SUPPORTED_MEDIA_TYPES.has(mediaType)) {
      return mediaType as SupportedMediaType;
    }
  }

  return "image/jpeg";
}

async function getMediaImageAsBase64(
  mediaId: string,
  uploadedById: string,
): Promise<{ base64: string; mediaType: SupportedMediaType }> {
  const media = await prisma.media.findFirst({
    where: { id: mediaId, uploadedById },
    select: { key: true, mimeType: true },
  });

  if (!media) {
    throw Boom.notFound("Image media not found");
  }

  if (!media.key || !MEDIA_KEY_PATTERN.test(media.key)) {
    throw Boom.badRequest("Image media is not available for analysis");
  }

  const response = await storageClient.send(
    new GetObjectCommand({
      Bucket: MEDIA_BUCKET,
      Key: media.key,
    }),
  );

  if (!response.Body) {
    throw Boom.badRequest("Image media is empty");
  }

  const bytes = await response.Body.transformToByteArray();
  const base64 = Buffer.from(bytes).toString("base64");
  const mediaType = getSupportedMediaType(response.ContentType, media.mimeType);

  return { base64, mediaType };
}

const router = express.Router();

router.post(
  "/analyze-image",
  validate({
    body: analyzePinImageRequestSchema,
  }),
  authenticate,
  requirePermission("pins.write"),
  asyncHandler(async (req, res) => {
    const { mediaId, analysisContext } = req.body;
    const tenant = getTenant();
    const uploadedById = req.user!.id;

    const [departments, imageData] = await Promise.all([
      prisma.department.findMany({
        select: { id: true, name: true, description: true },
      }),
      getMediaImageAsBase64(mediaId, uploadedById),
    ]);

    const imageBlock: ImageBlockParam = {
      type: "image",
      source: {
        type: "base64",
        media_type: imageData.mediaType,
        data: imageData.base64,
      },
    };

    const response = await anthropicClient.messages.create({
      model: AI_MODEL,
      max_tokens: 1024,
      system: buildImageAnalysisSystemPrompt(
        tenant.name,
        departments,
        analysisContext,
      ),
      messages: [
        {
          role: "user",
          content: [
            imageBlock,
            { type: "text", text: IMAGE_ANALYSIS_USER_MESSAGE },
          ],
        },
      ],
      tools: [IMAGE_ANALYSIS_TOOL],
      tool_choice: { type: "tool", name: IMAGE_ANALYSIS_TOOL.name },
    });

    const toolUseBlock = response.content.find(
      (block) => block.type === "tool_use",
    );

    if (!toolUseBlock || toolUseBlock.type !== "tool_use") {
      throw Boom.internal("AI did not return structured output");
    }

    const result = toolUseBlock.input as {
      analyzable: boolean;
      rejection_reason?: string;
      title: string;
      description: string;
      departmentId: string | null;
      checklistItems: string[];
      tags: string[];
    };

    if (!result.analyzable) {
      throw Boom.badRequest(
        result.rejection_reason ||
          "Unable to analyze this image. Please try a clearer photo.",
      );
    }

    if (result.departmentId) {
      const validDept = departments.find((d) => d.id === result.departmentId);
      if (!validDept) {
        result.departmentId = null;
      }
    }

    res.json({
      data: {
        title: result.title,
        description: result.description,
        departmentId: result.departmentId,
        checklistItems: result.checklistItems,
        tags: result.tags,
        aiModel: AI_MODEL,
      },
    });
  }),
);

export default router;
