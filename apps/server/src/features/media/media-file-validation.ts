import type { AllowedMediaType } from "@pin/contracts/media/values";

export const EXTENSION_BY_CONTENT_TYPE: Record<AllowedMediaType, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/heic": "heic",
  "image/heif": "heif",
  "image/webp": "webp",
  "image/gif": "gif",
  "video/mp4": "mp4",
  "video/quicktime": "mov",
  "video/webm": "webm",
  "application/pdf": "pdf",
};

const MEDIA_KEY_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.[a-z0-9]+$/i;

export function extensionForContentType(contentType: AllowedMediaType): string {
  return EXTENSION_BY_CONTENT_TYPE[contentType];
}

export function isValidMediaObjectKey(key: string): boolean {
  return MEDIA_KEY_PATTERN.test(key);
}

function startsWithBytes(buffer: Buffer, bytes: number[]): boolean {
  if (buffer.length < bytes.length) {
    return false;
  }

  return bytes.every((byte, index) => buffer[index] === byte);
}

function hasFtypBrand(buffer: Buffer, brands: string[]): boolean {
  if (buffer.length < 12) {
    return false;
  }

  if (buffer.toString("ascii", 4, 8) !== "ftyp") {
    return false;
  }

  const majorBrand = buffer.toString("ascii", 8, 12);
  return brands.includes(majorBrand);
}

export function matchesMagicBytes(
  buffer: Buffer,
  contentType: AllowedMediaType,
): boolean {
  switch (contentType) {
    case "image/jpeg":
      return startsWithBytes(buffer, [0xff, 0xd8, 0xff]);
    case "image/png":
      return startsWithBytes(buffer, [0x89, 0x50, 0x4e, 0x47]);
    case "image/gif":
      return (
        buffer.toString("ascii", 0, 6) === "GIF87a" ||
        buffer.toString("ascii", 0, 6) === "GIF89a"
      );
    case "image/webp":
      return (
        buffer.toString("ascii", 0, 4) === "RIFF" &&
        buffer.toString("ascii", 8, 12) === "WEBP"
      );
    case "image/heic":
      return hasFtypBrand(buffer, ["heic", "heix", "heim", "heis", "mif1"]);
    case "image/heif":
      return hasFtypBrand(buffer, ["heif", "mif1", "msf1"]);
    case "video/mp4":
      return hasFtypBrand(buffer, ["isom", "iso2", "mp41", "mp42", "avc1", "M4V "]);
    case "video/quicktime":
      return hasFtypBrand(buffer, ["qt  ", "moov"]);
    case "video/webm":
      return startsWithBytes(buffer, [0x1a, 0x45, 0xdf, 0xa3]);
    case "application/pdf":
      return buffer.toString("ascii", 0, 5) === "%PDF-";
    default:
      return false;
  }
}
