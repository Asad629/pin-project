import { getMapData } from "@mappedin/mappedin-js";
import prisma from "./client.js";
import { getTenant, getTenantId } from "./tenant-context.js";

export interface TenantLocationSyncResult {
  tenantId: string;
  tenantName: string;
  created: number;
  updated: number;
  softDeleted: number;
  restored: number;
  skipped: number;
  errors: number;
  safetyBlocked?: {
    reason: string;
    wouldDelete: number;
    existingCount: number;
    threshold: number;
  };
  processingTimeMs: number;
}

const SAFETY_THRESHOLD_PERCENT = 10;
const MIN_EXPECTED_LOCATIONS = 800;

function validateApiResponse(allLocations: any[]): {
  valid: boolean;
  error?: string;
} {
  if (!allLocations) {
    return { valid: false, error: "API returned null/undefined response" };
  }

  if (!Array.isArray(allLocations)) {
    return { valid: false, error: "API response is not an array" };
  }

  if (allLocations.length === 0) {
    return {
      valid: false,
      error: "API returned 0 locations - possible API outage",
    };
  }

  if (allLocations.length < MIN_EXPECTED_LOCATIONS) {
    return {
      valid: false,
      error: `API returned only ${allLocations.length} locations (expected at least ${MIN_EXPECTED_LOCATIONS}) - possible partial data`,
    };
  }

  const validLocations = allLocations.filter(
    (loc) => loc && loc.id && loc.name,
  );
  if (validLocations.length < allLocations.length * 0.9) {
    return {
      valid: false,
      error: `Too many malformed locations: ${
        allLocations.length - validLocations.length
      } invalid out of ${allLocations.length}`,
    };
  }

  return { valid: true };
}

function checkSafetyThreshold(
  toDeleteCount: number,
  existingCount: number,
): { safe: boolean; reason?: string } {
  if (existingCount === 0) return { safe: true };

  const deletePercent = (toDeleteCount / existingCount) * 100;
  if (deletePercent > SAFETY_THRESHOLD_PERCENT) {
    return {
      safe: false,
      reason: `Safety threshold exceeded: Would delete ${toDeleteCount} of ${existingCount} locations (${deletePercent.toFixed(
        1,
      )}% > ${SAFETY_THRESHOLD_PERCENT}% threshold)`,
    };
  }

  return { safe: true };
}

async function logSync(
  status: "success" | "failed" | "blocked",
  counts: {
    created: number;
    updated: number;
    softDeleted: number;
    restored: number;
    skipped: number;
    errors: number;
  },
  logData: {
    createdLocations: string[];
    updatedLocations: string[];
    deletedLocations: string[];
    restoredLocations: string[];
    apiLocationCount: number | null;
    dbLocationCount: number | null;
  },
  safetyBlockReason?: string,
  errorMessage?: string,
): Promise<void> {
  try {
    await prisma.locationSyncLog.create({
      data: {
        status,
        tenantId: getTenantId(),
        ...counts,
        apiLocationCount: logData.apiLocationCount,
        dbLocationCount: logData.dbLocationCount,
        safetyBlockReason,
        createdLocations: logData.createdLocations,
        updatedLocations: logData.updatedLocations,
        deletedLocations: logData.deletedLocations,
        restoredLocations: logData.restoredLocations,
        errorMessage,
      },
    });
  } catch (logError) {
    console.error("Failed to write seed location sync log", logError);
  }
}

export async function syncSeedTenantLocations(): Promise<TenantLocationSyncResult> {
  const tenant = getTenant();
  const startTime = Date.now();

  const counts = {
    created: 0,
    updated: 0,
    softDeleted: 0,
    restored: 0,
    skipped: 0,
    errors: 0,
  };

  let safetyBlocked: TenantLocationSyncResult["safetyBlocked"];

  const logData = {
    createdLocations: [] as string[],
    updatedLocations: [] as string[],
    deletedLocations: [] as string[],
    restoredLocations: [] as string[],
    apiLocationCount: null as number | null,
    dbLocationCount: null as number | null,
  };

  const mapData = await getMapData({
    mapId: tenant.mappedInMapId,
    key: tenant.mappedInClientId,
    secret: tenant.mappedInClientSecret,
  });
  const allLocations = mapData.getByType("enterprise-location");

  const validation = validateApiResponse(allLocations);
  if (!validation.valid) {
    await logSync("failed", counts, logData, undefined, validation.error);
    return {
      tenantId: tenant.id,
      tenantName: tenant.name,
      ...counts,
      processingTimeMs: Date.now() - startTime,
    };
  }

  logData.apiLocationCount = allLocations.length;

  const dbLocations = await prisma.locations.findMany();
  const activeDbLocations = dbLocations.filter((loc) => !loc.deletedAt);
  logData.dbLocationCount = activeDbLocations.length;

  const dbLocationMap = new Map(
    dbLocations.map((loc) => [loc.mappedinLocationId, loc]),
  );
  const mappedinLocationIds = new Set(allLocations.map((loc) => loc.id));

  for (const location of allLocations) {
    try {
      if (!location.spaces || location.spaces.length === 0) {
        counts.skipped++;
        continue;
      }

      const levelIds = Array.from(
        new Set(
          location.spaces.map((space: any) => space.floor?.id).filter(Boolean),
        ),
      );

      if (levelIds.length === 0) {
        counts.skipped++;
        continue;
      }

      const tags = (location.tags || []).map((tag: string) =>
        tag.toLowerCase(),
      );

      const center = location.spaces[0]?.center;
      const coordinates =
        center?.latitude && center?.longitude
          ? `${center.latitude},${center.longitude}`
          : null;

      const existingLocation = dbLocationMap.get(location.id);

      if (!existingLocation) {
        await prisma.locations.create({
          data: {
            name: location.name,
            mappedinLocationId: location.id,
            levelIds,
            tags,
            coordinates,
            building: null,
            tenantId: getTenantId(),
          },
        });
        counts.created++;
        logData.createdLocations.push(location.name);
      } else if (existingLocation.deletedAt) {
        await prisma.locations.update({
          where: { id: existingLocation.id },
          data: {
            name: location.name,
            levelIds,
            tags,
            coordinates,
            deletedAt: null,
          },
        });
        counts.restored++;
        logData.restoredLocations.push(location.name);
      } else {
        const levelIdsEqual =
          existingLocation.levelIds.length === levelIds.length &&
          existingLocation.levelIds.every((id) => levelIds.includes(id));

        const tagsEqual =
          existingLocation.tags.length === tags.length &&
          existingLocation.tags.every((tag) => tags.includes(tag));

        const needsUpdate =
          existingLocation.name !== location.name ||
          !levelIdsEqual ||
          !tagsEqual ||
          existingLocation.coordinates !== coordinates;

        if (needsUpdate) {
          await prisma.locations.update({
            where: { id: existingLocation.id },
            data: { name: location.name, levelIds, tags, coordinates },
          });
          counts.updated++;
          logData.updatedLocations.push(location.name);
        } else {
          counts.skipped++;
        }
      }
    } catch {
      counts.errors++;
    }
  }

  const orphanedLocations = activeDbLocations.filter(
    (dbLoc) => !mappedinLocationIds.has(dbLoc.mappedinLocationId),
  );

  if (orphanedLocations.length > 0) {
    const safetyCheck = checkSafetyThreshold(
      orphanedLocations.length,
      activeDbLocations.length,
    );

    if (!safetyCheck.safe) {
      safetyBlocked = {
        reason: safetyCheck.reason!,
        wouldDelete: orphanedLocations.length,
        existingCount: activeDbLocations.length,
        threshold: SAFETY_THRESHOLD_PERCENT,
      };
      logData.deletedLocations = orphanedLocations.map((l) => l.name);
      await logSync("blocked", counts, logData, safetyCheck.reason);
    } else {
      for (const orphanedLoc of orphanedLocations) {
        try {
          await prisma.locations.update({
            where: { id: orphanedLoc.id },
            data: { deletedAt: new Date() },
          });
          counts.softDeleted++;
          logData.deletedLocations.push(orphanedLoc.name);
        } catch {
          counts.errors++;
        }
      }
    }
  }

  if (!safetyBlocked) {
    await logSync("success", counts, logData);
  }

  return {
    tenantId: tenant.id,
    tenantName: tenant.name,
    ...counts,
    safetyBlocked,
    processingTimeMs: Date.now() - startTime,
  };
}
