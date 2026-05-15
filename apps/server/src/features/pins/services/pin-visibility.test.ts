import { cleanupDatabase } from "@/utils/testing/helpers/cleanup";
import { SEED } from "@/utils/testing/helpers/seed-constants";
import { as, TestUsers } from "@/utils/testing/helpers/test-users";
import { unscopedPrisma as prisma } from "@pin/database";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

describe("GET /pins/:id — visibility enforcement", () => {
  let publicPinId: string;
  let privatePinId: string;
  let otherDeptPinId: string;
  let assignedCrossDeptPinId: string;

  beforeAll(async () => {
    const publicPin = await prisma.pin.create({
      data: {
        title: "Public pin in Operations",
        status: "TODO",
        isPrivate: false,
        departmentId: SEED.DEPT_OPERATIONS,
        reportedById: TestUsers.admin.id,
        tenantId: SEED.TENANT_ID,
      },
    });
    publicPinId = publicPin.id;

    const privatePin = await prisma.pin.create({
      data: {
        title: "Private pin for admin only",
        status: "TODO",
        isPrivate: true,
        departmentId: SEED.DEPT_OPERATIONS,
        reportedById: TestUsers.admin.id,
        tenantId: SEED.TENANT_ID,
      },
    });
    privatePinId = privatePin.id;

    const otherDeptPin = await prisma.pin.create({
      data: {
        title: "Pin in Security dept",
        status: "TODO",
        isPrivate: false,
        departmentId: SEED.DEPT_SECURITY,
        reportedById: TestUsers.manager3.id,
        tenantId: SEED.TENANT_ID,
      },
    });
    otherDeptPinId = otherDeptPin.id;

    const assignedCrossDept = await prisma.pin.create({
      data: {
        title: "Assigned to user cross-dept",
        status: "TODO",
        isPrivate: false,
        departmentId: SEED.DEPT_SECURITY,
        reportedById: TestUsers.manager3.id,
        assigneeId: TestUsers.user.id,
        tenantId: SEED.TENANT_ID,
      },
    });
    assignedCrossDeptPinId = assignedCrossDept.id;
  });

  afterAll(async () => {
    await cleanupDatabase();
  });

  it("manager can view any non-private pin", async () => {
    const res = await as("admin").get(`/api/v1/pins/${publicPinId}`);
    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe(publicPinId);
  });

  it("manager can view pin from another department", async () => {
    const res = await as("admin").get(`/api/v1/pins/${otherDeptPinId}`);
    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe(otherDeptPinId);
  });

  it("user can view public pin in own department", async () => {
    const res = await as("user").get(`/api/v1/pins/${publicPinId}`);
    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe(publicPinId);
  });

  it("user cannot view pin from another department", async () => {
    const res = await as("user").get(`/api/v1/pins/${otherDeptPinId}`);
    expect(res.status).toBe(403);
  });

  it("user CAN view cross-dept pin if assigned to them", async () => {
    const res = await as("user").get(`/api/v1/pins/${assignedCrossDeptPinId}`);
    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe(assignedCrossDeptPinId);
  });

  it("user cannot view private pin they are not related to", async () => {
    const res = await as("user").get(`/api/v1/pins/${privatePinId}`);
    expect(res.status).toBe(403);
  });

  it("reporter can view their own private pin", async () => {
    const res = await as("admin").get(`/api/v1/pins/${privatePinId}`);
    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe(privatePinId);
  });

  it("returns 404 for nonexistent pin", async () => {
    const res = await as("admin").get(`/api/v1/pins/${SEED.FAKE_ID}`);
    expect(res.status).toBe(404);
  });
});
