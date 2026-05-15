import { buildLocationSyncJobResult } from "../features/locations/sync/locationSync.utils";
import { syncTenantLocations } from "../features/locations/sync/locationSyncService";
import { log } from "../middleware/logger";
import { forEachTenant } from "../utils/tenantUtils";

async function main() {
  log.info("Starting Mappedin location sync");

  try {
    const tenantResults = await forEachTenant(
      "Location sync",
      syncTenantLocations,
    );

    const result = buildLocationSyncJobResult(tenantResults);

    log.info({ summary: result.summary }, "Sync completed successfully");

    process.exit(0);
  } catch (error) {
    log.error({ err: error }, "Sync failed");
    process.exit(1);
  }
}

main();
