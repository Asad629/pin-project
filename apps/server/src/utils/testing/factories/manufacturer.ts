import { as } from "../helpers/test-users";
import { getRandomName } from "../helpers/utils";

interface CreateManufacturerOptions {
  name?: string;
}

export async function createTestManufacturer(
  overrides: CreateManufacturerOptions = {},
) {
  return as("admin")
    .post("/api/v1/manufacturers")
    .send({
      name: getRandomName("Test Mfr"),
      ...overrides,
    });
}
