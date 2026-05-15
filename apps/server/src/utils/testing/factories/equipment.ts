import { SEED } from "../helpers/seed-constants";
import { as } from "../helpers/test-users";
import { getRandomName } from "../helpers/utils";

interface CreateEquipmentOptions {
  name?: string;
  equipmentTypeId?: string;
  manufacturerId?: string;
  condition?: string;
  locationId?: string;
  departmentIds?: string[];
}

export async function createTestEquipment(
  overrides: CreateEquipmentOptions = {},
) {
  return as("admin")
    .post("/api/v1/equipment")
    .send({
      name: getRandomName("Test Equipment"),
      equipmentTypeId: SEED.EQUIPMENT_TYPE_ID,
      condition: "GOOD",
      ...overrides,
    });
}
