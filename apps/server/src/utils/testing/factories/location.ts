import { unscopedPrisma as prisma } from "@pin/database";
import { SEED } from "../helpers/seed-constants";
import { getRandomName } from "../helpers/utils";

interface CreateLocationOptions {
  name?: string;
  levelIds?: string[];
  tenantId?: string;
  mappedinLocationId?: string;
}

export async function createTestLocation(
  overrides: CreateLocationOptions = {},
) {
  const base = getRandomName("loc");
  return prisma.locations.create({
    data: {
      name: getRandomName("Test Location"),
      mappedinLocationId: `el_test_${base}`,
      levelIds: [...SEED.DEFAULT_LEVEL_IDS],
      tenantId: SEED.TENANT_ID,
      ...overrides,
    },
  });
}
