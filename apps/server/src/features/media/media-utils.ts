import { MEDIA_BUCKET, MEDIA_DOMAIN, storageClient } from "@/config/storage";
import { log } from "@/middleware/logger";
import { DeleteObjectsCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import Boom from "@hapi/boom";
import {
  allowedMediaTypeValues,
  type AllowedMediaType,
} from "@pin/contracts/media/values";
import DOMPurify from "dompurify";
import { JSDOM } from "jsdom";
import { v4 as uuidv4 } from "uuid";

const purify = DOMPurify(new JSDOM("").window as any);

export const ALLOWED_MEDIA_TYPES = allowedMediaTypeValues;

export function isAllowedMediaType(type: string): type is AllowedMediaType {
  return (ALLOWED_MEDIA_TYPES as readonly string[]).includes(type);
}

export const generatePresignedUrl = async (
  filename: string,
  contentType: string,
) => {
  if (!isAllowedMediaType(contentType)) {
    throw Boom.badRequest(
      `Unsupported file type: ${contentType}. Allowed types: ${ALLOWED_MEDIA_TYPES.join(
        ", ",
      )}`,
    );
  }

  const uuid = uuidv4();
  const extension = filename.split(".").pop() || "jpg";
  const key = `${uuid}.${extension}`;

  const command = new PutObjectCommand({
    Bucket: MEDIA_BUCKET,
    Key: key,
    ContentType: contentType,
  });

  const uploadUrl = await getSignedUrl(storageClient, command, {
    expiresIn: 3600,
  });

  const fileUrl = `https://${MEDIA_DOMAIN}/${key}`;

  return { uploadUrl, fileUrl, key, id: uuid };
};

export const extractKeyFromUrl = (url: string): string => {
  try {
    const parsed = new URL(url);
    return parsed.pathname.replace(/^\//, "");
  } catch (error) {
    log.error({ err: error, url }, "Error extracting key from URL");
    return "";
  }
};

export const extractKeysFromUrls = (urls: string[]): string[] => {
  return urls.map(extractKeyFromUrl).filter((key) => key !== "");
};

export const deleteStorageObjects = async (keys: string[]): Promise<void> => {
  if (keys.length === 0) return;

  const command = new DeleteObjectsCommand({
    Bucket: MEDIA_BUCKET,
    Delete: {
      Objects: keys.map((key) => ({ Key: key })),
      Quiet: false,
    },
  });

  console.info(`Storage Delete: Deleting ${keys.length} objects`);
  const result = await storageClient.send(command);

  if (result.Errors && result.Errors.length > 0) {
    log.error({ errors: result.Errors }, "Storage delete errors");
    throw Boom.internal(
      `Failed to delete some files: ${result.Errors.map((e) => e.Message).join(
        ", ",
      )}`,
    );
  }
};

interface SvgFile {
  name: string;
  type: string;
  base64Data: string;
  sizeBytes: number;
}

export const uploadSvg = async (
  svgFiles: SvgFile[],
): Promise<string | null> => {
  if (!svgFiles || svgFiles.length === 0) return null;

  const svgFile = svgFiles[0];
  const rawSvg = Buffer.from(svgFile.base64Data, "base64").toString("utf-8");
  const svgContent = purify.sanitize(rawSvg, {
    USE_PROFILES: { svg: true, svgFilters: true },
    ADD_TAGS: ["use"],
    FORBID_TAGS: ["script", "style"],
    FORBID_ATTR: ["onclick", "onerror", "onload", "xlink:href"],
  });

  if (!svgContent.trim()) {
    throw Boom.badRequest(
      "SVG content is empty or contains only unsafe elements",
    );
  }

  const uuid = uuidv4();
  const key = `icons/${uuid}.svg`;

  const command = new PutObjectCommand({
    Bucket: MEDIA_BUCKET,
    Key: key,
    Body: svgContent,
    ContentType: "image/svg+xml",
  });

  await storageClient.send(command);

  return `https://${MEDIA_DOMAIN}/${key}`;
};

interface LogoFile {
  name: string;
  type: string;
  base64Data: string;
  sizeBytes: number;
}

export const uploadLogo = async (
  logoFiles: LogoFile[],
): Promise<string | null> => {
  if (!logoFiles || logoFiles.length === 0) return null;

  const logoFile = logoFiles[0];
  const logoContent = Buffer.from(logoFile.base64Data, "base64");

  const uuid = uuidv4();
  const extension = logoFile.name.split(".").pop()?.toLowerCase() || "png";
  const key = `logos/${uuid}.${extension}`;

  const command = new PutObjectCommand({
    Bucket: MEDIA_BUCKET,
    Key: key,
    Body: logoContent,
    ContentType:
      logoFile.type || `image/${extension === "jpg" ? "jpeg" : extension}`,
  });

  await storageClient.send(command);

  return `https://${MEDIA_DOMAIN}/${key}`;
};

export const deleteMediaByUrls = async (urls: string[]): Promise<void> => {
  if (urls.length === 0) return;

  try {
    const keys = extractKeysFromUrls(urls);
    if (keys.length > 0) {
      await deleteStorageObjects(keys);
      console.info(`Storage Cleanup: Deleted ${keys.length} media files`);
    }
  } catch (error) {
    log.error({ err: error }, "Storage cleanup error");
  }
};

export const deleteMediaByKeys = async (keys: string[]): Promise<void> => {
  if (keys.length === 0) return;

  try {
    await deleteStorageObjects(keys);
    console.info(`Storage Cleanup: Deleted ${keys.length} media files by key`);
  } catch (error) {
    log.error({ err: error }, "Storage key cleanup error");
  }
};

export function getMediaReadUrl(key: string): string {
  return `https://${MEDIA_DOMAIN}/${key}`;
}
