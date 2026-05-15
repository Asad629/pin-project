import { cleanupDatabase } from "@/utils/testing/helpers/cleanup";
import { SEED } from "@/utils/testing/helpers/seed-constants";
import { as, TestUsers } from "@/utils/testing/helpers/test-users";
import { unscopedPrisma as prisma } from "@pin/database";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

describe("GET /pins/search — scoping", () => {
  let deptPinId: string;
  let assignedCrossDeptId: string;
  let createdCrossDeptId: string;
  let followedCrossDeptId: string;
  let unrelatedCrossDeptId: string;
  let recentPinId: string;
  let oldPinId: string;

  beforeAll(async () => {
    await prisma.pin.deleteMany({
      where: { title: { startsWith: "Search-Scope" } },
    });

    const deptPin = await prisma.pin.create({
      data: {
        title: "Search-Scope-Dept-Pin",
        status: "TODO",
        isPrivate: false,
        departmentId: SEED.DEPT_OPERATIONS,
        reportedById: TestUsers.admin.id,
        tenantId: SEED.TENANT_ID,
      },
    });
    deptPinId = deptPin.id;

    // 2. Pin in Security dept, assigned to user — should appear for user
    const assignedCrossDept = await prisma.pin.create({
      data: {
        title: "Search-Scope-Assigned-CrossDept",
        status: "TODO",
        isPrivate: false,
        departmentId: SEED.DEPT_SECURITY,
        reportedById: TestUsers.manager3.id,
        assigneeId: TestUsers.user.id,
        tenantId: SEED.TENANT_ID,
      },
    });
    assignedCrossDeptId = assignedCrossDept.id;

    // 3. Pin in Security dept, created by user — should appear for user
    const createdCrossDept = await prisma.pin.create({
      data: {
        title: "Search-Scope-Created-CrossDept",
        status: "TODO",
        isPrivate: false,
        departmentId: SEED.DEPT_SECURITY,
        reportedById: TestUsers.user.id,
        tenantId: SEED.TENANT_ID,
      },
    });
    createdCrossDeptId = createdCrossDept.id;

    // 4. Pin in Security dept, user is follower — should appear for user
    const followedCrossDept = await prisma.pin.create({
      data: {
        title: "Search-Scope-Followed-CrossDept",
        status: "TODO",
        isPrivate: false,
        departmentId: SEED.DEPT_SECURITY,
        reportedById: TestUsers.manager3.id,
        followers: { connect: [{ id: TestUsers.user.id }] },
        tenantId: SEED.TENANT_ID,
      },
    });
    followedCrossDeptId = followedCrossDept.id;

    // 5. Pin in Security dept, no relation to user — should NOT appear for user
    const unrelatedCrossDept = await prisma.pin.create({
      data: {
        title: "Search-Scope-Unrelated-CrossDept",
        status: "TODO",
        isPrivate: false,
        departmentId: SEED.DEPT_SECURITY,
        reportedById: TestUsers.manager3.id,
        tenantId: SEED.TENANT_ID,
      },
    });
    unrelatedCrossDeptId = unrelatedCrossDept.id;

    // 6. Recent pin (for date range testing)
    const recentPin = await prisma.pin.create({
      data: {
        title: "Search-Scope-Recent-Pin",
        status: "TODO",
        isPrivate: false,
        departmentId: SEED.DEPT_OPERATIONS,
        reportedById: TestUsers.admin.id,
        createdAt: new Date("2026-03-25T12:00:00Z"),
        tenantId: SEED.TENANT_ID,
      },
    });
    recentPinId = recentPin.id;

    // 7. Old pin (for date range testing)
    const oldPin = await prisma.pin.create({
      data: {
        title: "Search-Scope-Old-Pin",
        status: "TODO",
        isPrivate: false,
        departmentId: SEED.DEPT_OPERATIONS,
        reportedById: TestUsers.admin.id,
        createdAt: new Date("2025-01-01T12:00:00Z"),
        tenantId: SEED.TENANT_ID,
      },
    });
    oldPinId = oldPin.id;
  });

  afterAll(async () => {
    await cleanupDatabase();
  });

  it("returns pins from user department (team scoping)", async () => {
    const res = await as("user").get(
      "/api/v1/pins/search?q=Search-Scope-Dept-Pin",
    );

    expect(res.status).toBe(200);
    expect(res.body.data.some((p: any) => p.id === deptPinId)).toBe(true);
  });

  it("returns cross-dept pin assigned to user", async () => {
    const res = await as("user").get(
      "/api/v1/pins/search?q=Search-Scope-Assigned-CrossDept",
    );

    expect(res.status).toBe(200);
    expect(res.body.data.some((p: any) => p.id === assignedCrossDeptId)).toBe(
      true,
    );
  });

  it("returns cross-dept pin created by user", async () => {
    const res = await as("user").get(
      "/api/v1/pins/search?q=Search-Scope-Created-CrossDept",
    );

    expect(res.status).toBe(200);
    expect(res.body.data.some((p: any) => p.id === createdCrossDeptId)).toBe(
      true,
    );
  });

  it("returns cross-dept pin user follows", async () => {
    const res = await as("user").get(
      "/api/v1/pins/search?q=Search-Scope-Followed-CrossDept",
    );

    expect(res.status).toBe(200);
    expect(res.body.data.some((p: any) => p.id === followedCrossDeptId)).toBe(
      true,
    );
  });

  it("does NOT return unrelated cross-dept pin", async () => {
    const res = await as("user").get(
      "/api/v1/pins/search?q=Search-Scope-Unrelated-CrossDept",
    );

    expect(res.status).toBe(200);
    expect(res.body.data.some((p: any) => p.id === unrelatedCrossDeptId)).toBe(
      false,
    );
  });

  it("filters by createdAfter date range", async () => {
    const res = await as("user").get(
      "/api/v1/pins/search?q=Search-Scope&createdAfter=2026-03-01T00:00:00Z",
    );

    expect(res.status).toBe(200);
    expect(res.body.data.some((p: any) => p.id === recentPinId)).toBe(true);
    expect(res.body.data.some((p: any) => p.id === oldPinId)).toBe(false);
  });

  it("filters by createdBefore date range", async () => {
    const res = await as("user").get(
      "/api/v1/pins/search?q=Search-Scope&createdBefore=2025-06-01T00:00:00Z",
    );

    expect(res.status).toBe(200);
    expect(res.body.data.some((p: any) => p.id === oldPinId)).toBe(true);
    expect(res.body.data.some((p: any) => p.id === recentPinId)).toBe(false);
  });

  it("ignores status/priority/ownership params", async () => {
    const res = await as("user").get(
      "/api/v1/pins/search?q=Search-Scope-Dept-Pin&status=BLOCKED&priority=OVERDUE&ownership=assigned",
    );

    expect(res.status).toBe(200);
    // Should still return the pin despite passing filters that would exclude it
    expect(res.body.data.some((p: any) => p.id === deptPinId)).toBe(true);
  });

  it("manager sees all public pins across departments plus personal", async () => {
    const res = await as("admin").get("/api/v1/pins/search?q=Search-Scope");

    expect(res.status).toBe(200);
    // Manager (admin) should see pins from all departments
    expect(res.body.data.some((p: any) => p.id === deptPinId)).toBe(true);
    expect(res.body.data.some((p: any) => p.id === unrelatedCrossDeptId)).toBe(
      true,
    );
  });
});
