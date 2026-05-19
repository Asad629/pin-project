import {
  enqueueExternalReporterEmail,
  formatExternalReporterTimestamp,
} from "@/features/external-emails";
import {
  extractAndValidateMediaKeyFromUrl,
  generatePresignedUrl,
  validateUploadedMediaObject,
} from "@/features/media/media-utils";
import { allowedMediaTypeSchema } from "@pin/contracts/media";
import { create as createPin } from "@/features/pins/services/crud";
import { getTenant, getTenantId } from "@/lib/tenantContext";
import { log } from "@/middleware/logger";
import Boom from "@hapi/boom";
import prisma from "@pin/database";

const TURNSTILE_VERIFY_URL =
  "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export async function verifyTurnstile(token: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      log.error("TURNSTILE_SECRET_KEY is not configured");
      throw Boom.internal("CAPTCHA verification not configured");
    }
    return true;
  }

  const response = await fetch(TURNSTILE_VERIFY_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ secret, response: token }),
  });

  const result = await response.json();
  return result.success === true;
}

export async function getPublicLocationById(locationId: string) {
  const location = await prisma.locations.findFirst({
    where: {
      id: locationId,
      deletedAt: null,
    },
    select: {
      id: true,
      name: true,
      building: true,
    },
  });

  if (!location) {
    throw Boom.notFound("Location not found");
  }

  return location;
}

interface PublicMediaFile {
  url: string;
  fileName: string;
  mimeType: string;
}

interface CreatePublicPinInput {
  locationId: string;
  title: string;
  description?: string;
  reporterEmail?: string;
  reporterName?: string;
  files?: PublicMediaFile[];
}

export async function createPublicPin(input: CreatePublicPinInput) {
  const tenant = getTenant();

  const location = await prisma.locations.findFirst({
    where: {
      id: input.locationId,
      deletedAt: null,
    },
  });

  if (!location) {
    throw Boom.notFound("Location not found");
  }

  let mediaIds: string[] = [];
  if (input.files && input.files.length > 0) {
    const validatedFiles = await Promise.all(
      input.files.map(async (file) => {
        const parsedMimeType = allowedMediaTypeSchema.safeParse(file.mimeType);
        if (!parsedMimeType.success) {
          throw Boom.badRequest("Unsupported file type");
        }

        const key = extractAndValidateMediaKeyFromUrl(file.url);
        await validateUploadedMediaObject(key, parsedMimeType.data);

        return {
          url: file.url,
          key,
          fileName: file.fileName,
          mimeType: parsedMimeType.data,
        };
      }),
    );

    const mediaRecords = await prisma.media.createManyAndReturn({
      data: validatedFiles.map((f) => ({
        url: f.url,
        key: f.key,
        fileName: f.fileName,
        fileSize: 0,
        mimeType: f.mimeType,
        tenantId: getTenantId(),
      })),
    });
    mediaIds = mediaRecords.map((m) => m.id);
  }

  const result = await createPin({
    title: input.title,
    description: input.description || null,
    coordinates: location.coordinates || null,
    mappedinLocationId: location.mappedinLocationId,
    departmentId: tenant.defaultQrDepartmentId || null,
    creationPlatform: "QR_CODE",
    source: "USER",
    externalReporterEmail: input.reporterEmail || null,
    externalReporterName: input.reporterName || null,
    tenantId: getTenantId(),
    assigneeId: null,
    urgent: false,
    isPrivate: false,
    mediaIds,
  });

  const newPin = result as { id: string; title: string; status: string };

  if (input.reporterEmail) {
    await enqueueExternalReporterEmail({
      to: input.reporterEmail,
      subject: "Your request has been received",
      heading: "Request Received",
      message:
        "The facilities team has been notified and will follow up. You will receive an email when the status of your request changes.",
      details: [
        { label: "Submitted", value: formatExternalReporterTimestamp() },
        { label: "Title", value: newPin.title },
        ...(input.description
          ? [{ label: "Description", value: input.description }]
          : []),
        { label: "Location", value: location.name },
      ],
      jobName: "creation",
    });
  }

  return {
    pinId: newPin.id,
    location: location.name,
    status: newPin.status,
  };
}

export async function searchPublicLocations(query: string, limit = 20) {
  const where = {
    deletedAt: null,
    ...(query.trim() && {
      OR: [
        { name: { contains: query.trim(), mode: "insensitive" as const } },
        { building: { contains: query.trim(), mode: "insensitive" as const } },
      ],
    }),
  };

  const locations = await prisma.locations.findMany({
    where,
    select: {
      id: true,
      name: true,
      building: true,
    },
    orderBy: { name: "asc" },
    take: limit,
  });

  return locations;
}

export async function generatePublicPresignedUrls(
  files: { filename: string; contentType: string }[],
) {
  return Promise.all(
    files.map((file) => generatePresignedUrl(file.filename, file.contentType)),
  );
}
