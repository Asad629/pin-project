import { SEED } from "@/utils/testing/helpers/seed-constants";
import { as, TestUsers } from "@/utils/testing/helpers/test-users";
import { unscopedPrisma as prisma } from "@pin/database";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

describe("DELETE /users/:id — admin access enforcement", () => {
  let expendableUserId: string;

  beforeAll(async () => {
    const creds = await prisma.userCredentials.findFirst({
      where: { userId: TestUsers.admin.id },
      select: { password: true },
    });

    const userRoleRecord = await prisma.role.findFirstOrThrow({
      where: { tenantId: SEED.TENANT_ID, name: "User" },
    });

    const user = await prisma.user.create({
      data: {
        firstName: "Expendable",
        lastName: "TestUser",
        email: `expendable-${Date.now()}@pin.com`,
        phone: "0000000000",
        roleId: userRoleRecord.id,
        tenantId: SEED.TENANT_ID,
        departments: {
          connect: { id: SEED.DEPT_OPERATIONS },
        },
      },
    });
    expendableUserId = user.id;

    await prisma.userCredentials.create({
      data: {
        userId: user.id,
        tenantId: SEED.TENANT_ID,
        password: creds!.password,
      },
    });
  });

  afterAll(async () => {
    await prisma.userCredentials
      .deleteMany({ where: { userId: expendableUserId } })
      .catch(() => {});
    await prisma.user
      .deleteMany({ where: { id: expendableUserId } })
      .catch(() => {});
  });

  it("non-admin user cannot delete users", async () => {
    const res = await as("user").delete(`/api/v1/users/${expendableUserId}`);
    expect(res.status).toBe(403);
  });

  it("non-admin manager cannot delete users", async () => {
    const res = await as("manager").delete(`/api/v1/users/${expendableUserId}`);
    expect(res.status).toBe(403);
  });

  it("admin user can delete users", async () => {
    const res = await as("admin").delete(`/api/v1/users/${expendableUserId}`);
    expect(res.status).toBe(204);

    const deleted = await prisma.user.findFirst({
      where: { id: expendableUserId, deletedAt: null },
    });
    expect(deleted).toBeNull();
  });
});
