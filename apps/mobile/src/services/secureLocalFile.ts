import * as FileSystem from "expo-file-system/legacy";

const SECURE_MEDIA_DIR = `${FileSystem.cacheDirectory ?? ""}secure-media/`;

const internalStorageRoots = [
  FileSystem.cacheDirectory,
  FileSystem.documentDirectory,
].filter((root): root is string => Boolean(root));

export function isSecureAppStorageUri(uri: string): boolean {
  return internalStorageRoots.some((root) => uri.startsWith(root));
}

async function ensureSecureMediaDirectory(): Promise<void> {
  if (!FileSystem.cacheDirectory) {
    throw new Error("App cache directory is unavailable");
  }

  await FileSystem.makeDirectoryAsync(SECURE_MEDIA_DIR, { intermediates: true });
}

function sanitizeFileName(fileName: string): string {
  return fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
}

export async function copyToSecureAppStorage(
  sourceUri: string,
  preferredName?: string,
): Promise<string> {
  await ensureSecureMediaDirectory();

  const safeName = sanitizeFileName(
    preferredName || `media-${Date.now()}-${Math.random().toString(36).slice(2)}`,
  );
  const destinationUri = `${SECURE_MEDIA_DIR}${safeName}`;

  await FileSystem.copyAsync({
    from: sourceUri,
    to: destinationUri,
  });

  return destinationUri;
}

export async function deleteSecureLocalFile(uri: string): Promise<void> {
  if (!isSecureAppStorageUri(uri)) {
    return;
  }

  await FileSystem.deleteAsync(uri, { idempotent: true });
}

/** Copies picker/camera URIs into private app storage before processing. */
export async function stageInSecureAppStorage(
  sourceUri: string,
  preferredName?: string,
): Promise<{ uri: string; cleanup: () => Promise<void> }> {
  if (isSecureAppStorageUri(sourceUri)) {
    return {
      uri: sourceUri,
      cleanup: async () => {},
    };
  }

  const stagedUri = await copyToSecureAppStorage(sourceUri, preferredName);

  return {
    uri: stagedUri,
    cleanup: async () => deleteSecureLocalFile(stagedUri),
  };
}
