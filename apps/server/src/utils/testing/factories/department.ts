import { as } from "../helpers/test-users";
import { getRandomName } from "../helpers/utils";

interface CreateDepartmentOptions {
  name?: string;
  color?: string;
}

export async function createTestDepartment(
  overrides: CreateDepartmentOptions = {},
) {
  return as("admin")
    .post("/api/v1/departments")
    .send({
      name: getRandomName("Test Dept"),
      color: "#FF0000",
      ...overrides,
    });
}
