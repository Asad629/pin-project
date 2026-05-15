const VIDEO_EXTENSIONS = ["mp4", "mov", "avi", "mkv", "m4v"];
const IMAGE_EXTENSIONS = ["jpg", "jpeg", "png", "gif", "webp", "bmp"];
const DOCUMENT_EXTENSIONS = ["pdf"];

const getFileExtension = (uri: string): string => {
  return uri.split(".").pop()?.toLowerCase() || "";
};

export const isVideoFile = (uri: string): boolean => {
  const extension = getFileExtension(uri);
  return VIDEO_EXTENSIONS.includes(extension);
};

export const isImageFile = (uri: string): boolean => {
  const extension = getFileExtension(uri);
  return IMAGE_EXTENSIONS.includes(extension);
};

export const isDocumentFile = (uri: string): boolean => {
  const extension = getFileExtension(uri);
  return DOCUMENT_EXTENSIONS.includes(extension);
};

export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
};
