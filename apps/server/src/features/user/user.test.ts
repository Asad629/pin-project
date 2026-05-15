import {
  cleanupDatabase,
  cleanupTestUsers,
} from "@/utils/testing/helpers/cleanup";
import { SEED } from "@/utils/testing/helpers/seed-constants";
import { anonymous, as, noTenant } from "@/utils/testing/helpers/test-users";
import { unscopedPrisma as prisma } from "@pin/database";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

describe("Users", () => {
  afterAll(async () => {
    await cleanupDatabase();
    await cleanupTestUsers();
  });

  let testUserId: string;
  let userRole: { id: string };
  const testEmail = `test-dev-${Date.now()}@pin.com`;

  beforeAll(async () => {
    userRole = await prisma.role.findFirstOrThrow({
      where: { tenantId: SEED.TENANT_ID, name: "User" },
    });

    const user = await prisma.user.create({
      data: {
        firstName: "John",
        lastName: "Developer",
        email: testEmail,
        roleId: userRole.id,
        tenantId: SEED.TENANT_ID,
        departments: {
          connect: { id: SEED.DEPT_OPERATIONS },
        },
      },
    });
    testUserId = user.id;

    await prisma.pin.create({
      data: {
        title: "Found leak",
        status: "TODO",
        reportedById: testUserId,
        tenantId: SEED.TENANT_ID,
        departmentId: SEED.DEPT_OPERATIONS,
      },
    });
  });

  it("SEARCH / should find user by name (case-insensitive)", async () => {
    const res = await as("admin").get("/api/v1/users/search?query=JOHN");

    expect(res.status).toBe(200);
    expect(
      res.body.data.some(
        (e: any) => e.firstName === "John" && e.lastName === "Developer",
      ),
    ).toBe(true);
  });

  it("SEARCH / should respect the limit query parameter", async () => {
    const res = await as("admin").get("/api/v1/users/search?query=@&limit=1");

    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeLessThanOrEqual(1);
  });

  it("PIN / should return pins reported by the user (default type)", async () => {
    const res = await as("admin").get(`/api/v1/users/${testUserId}/pins`);

    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(1);
    expect(res.body.data[0].title).toBe("Found leak");
  });

  it("PIN / should return 404 if user does not exist", async () => {
    const res = await as("admin").get("/api/v1/users/non-existent-id/pins");
    expect(res.status).toBe(404);
    expect(res.text).toContain("User not found");
  });

  it("GET /users - Should return the list of users for that tenant", async () => {
    const response = await as("admin").get("/api/v1/users");
    expect(response.status).toBe(200);
    expect(response.body.data).toBeDefined();
  });

  it("GET /users - should require authentication when no token is present", async () => {
    const response = await noTenant().get("/api/v1/users");
    expect(response.status).toBe(401);
    expect(response.text).toContain("Access denied. Token missing.");
  });

  it("GET /users/id - Should return the user by id", async () => {
    const response = await as("admin").get(`/api/v1/users/${SEED.USER_ID}`);
    expect(response.status).toBe(200);
    expect(response.body.data).toBeDefined();
  });

  it("GET /users/id - should require authentication when no token is present", async () => {
    const response = await noTenant().get(
      "/api/v1/users/11111111-1111-4111-8111-1111111111012323",
    );
    expect(response.status).toBe(401);
    expect(response.text).toContain("Access denied. Token missing.");
  });

  it("GET /users/id - Should return error if user id is none existent", async () => {
    const response = await as("admin").get("/api/v1/users/qwew");
    expect(response.status).toBe(404);
    expect(response.text).toContain("User not found");
  });

  it("PUT /:id - Should update user successfully", async () => {
    const user = await prisma.user.findFirst({
      where: { email: SEED.MANAGER_EMAIL },
    });
    const phone = "1231323";
    const response = await as("admin")
      .put(`/api/v1/users/${user?.id}`)
      .send({ phone: phone });
    expect(response.status).toBe(200);
    const updated = await prisma.user.findUnique({
      where: { id: user?.id },
    });
    expect(updated?.phone).toBe(phone);
  });

  it("DELETE / should soft delete user and anonymize email", async () => {
    const assignedPin = await prisma.pin.create({
      data: {
        title: "Assigned Task",
        status: "TODO",
        reportedById: testUserId,
        assigneeId: testUserId,
        tenantId: SEED.TENANT_ID,
        departmentId: SEED.DEPT_OPERATIONS,
      },
    });

    const res = await as("admin").delete(`/api/v1/users/${testUserId}`);

    expect(res.status).toBe(204);

    const deletedUser = await prisma.user.findUnique({
      where: { id: testUserId },
    });
    expect(deletedUser?.deletedAt).not.toBeNull();
    expect(deletedUser?.email).toContain("_deleted_");

    const updatedPin = await prisma.pin.findUnique({
      where: { id: assignedPin.id },
    });
    expect(updatedPin?.assigneeId).toBeNull();
  });

  it("DELETE / should return error when deleting already deleted or non-existent user", async () => {
    const res = await as("admin").delete("/api/v1/users/test");
    expect(res.status).toBe(404);
    expect(res.text).toContain("User not found");
  });

  describe("Multi-department membership", () => {
    let multiDeptUserId: string;

    beforeAll(async () => {
      const user = await prisma.user.create({
        data: {
          firstName: "Multi",
          lastName: "DeptUser",
          email: `multi-dept-${Date.now()}@pin.com`,
          roleId: userRole.id,
          tenantId: SEED.TENANT_ID,
          departments: {
            connect: [
              { id: SEED.DEPT_OPERATIONS },
              { id: SEED.DEPT_IT },
              { id: SEED.DEPT_SECURITY },
            ],
          },
        },
      });
      multiDeptUserId = user.id;
    });

    it("GET /:id should return all department memberships", async () => {
      const res = await as("admin").get(`/api/v1/users/${multiDeptUserId}`);

      expect(res.status).toBe(200);
      expect(res.body.data.departments).toHaveLength(3);
      const deptIds = res.body.data.departments.map((d: any) => d.id);
      expect(deptIds).toContain(SEED.DEPT_OPERATIONS);
      expect(deptIds).toContain(SEED.DEPT_IT);
      expect(deptIds).toContain(SEED.DEPT_SECURITY);
    });

    it("PUT /:id should update department memberships", async () => {
      const res = await as("admin")
        .put(`/api/v1/users/${multiDeptUserId}`)
        .send({ departmentIds: [SEED.DEPT_MAINTENANCE, SEED.DEPT_ELECTRIC] });

      expect(res.status).toBe(200);
      expect(res.body.data.departments).toHaveLength(2);
      const deptIds = res.body.data.departments.map((d: any) => d.id);
      expect(deptIds).toContain(SEED.DEPT_MAINTENANCE);
      expect(deptIds).toContain(SEED.DEPT_ELECTRIC);
      expect(deptIds).not.toContain(SEED.DEPT_OPERATIONS);
    });

    it("GET /users list should include departments array for each user", async () => {
      const res = await as("admin").get("/api/v1/users");

      expect(res.status).toBe(200);
      const user = res.body.data.find((u: any) => u.id === multiDeptUserId);
      expect(user).toBeDefined();
      expect(user.departments).toHaveLength(2);
    });

    it("user should appear in each department they belong to", async () => {
      const res1 = await as("admin").get(
        `/api/v1/departments/${SEED.DEPT_MAINTENANCE}`,
      );
      const res2 = await as("admin").get(
        `/api/v1/departments/${SEED.DEPT_ELECTRIC}`,
      );

      expect(res1.status).toBe(200);
      expect(res2.status).toBe(200);

      const inMaintenance = res1.body.data.users?.some(
        (u: any) => u.id === multiDeptUserId,
      );
      const inElectric = res2.body.data.users?.some(
        (u: any) => u.id === multiDeptUserId,
      );
      expect(inMaintenance).toBe(true);
      expect(inElectric).toBe(true);
    });

    it("should not have departmentId or accessibleDepartments in response", async () => {
      const res = await as("admin").get(`/api/v1/users/${multiDeptUserId}`);

      expect(res.status).toBe(200);
      expect(res.body.data).not.toHaveProperty("accessibleDepartments");
      expect(res.body.data).not.toHaveProperty("managedDepartments");
    });
  });

  describe("Role-based access", () => {
    it("GET /:id should include role object with permissions and scope", async () => {
      const res = await as("admin").get(`/api/v1/users/${SEED.USER_ID}`);

      expect(res.status).toBe(200);
      expect(res.body.data.role).toBeDefined();
      expect(res.body.data.role).toHaveProperty("id");
      expect(res.body.data.role).toHaveProperty("name");
      expect(res.body.data.role).toHaveProperty("scope");
      expect(res.body.data.role).toHaveProperty("permissions");
      expect(Array.isArray(res.body.data.role.permissions)).toBe(true);
    });

    it("PUT /:id - admin can change user role", async () => {
      const managerRole = await prisma.role.findFirstOrThrow({
        where: { tenantId: SEED.TENANT_ID, name: "Manager" },
      });
      const targetUser = await prisma.user.create({
        data: {
          firstName: "Role",
          lastName: "Target",
          email: `role-target-${Date.now()}@pin.com`,
          roleId: userRole.id,
          tenantId: SEED.TENANT_ID,
          departments: {
            connect: { id: SEED.DEPT_OPERATIONS },
          },
        },
      });

      const res = await as("admin")
        .put(`/api/v1/users/${targetUser.id}`)
        .send({ roleId: managerRole.id });

      expect(res.status).toBe(200);
      expect(res.body.data.role.name).toBe("Manager");
    });

    it("PUT /:id - should reject cross-tenant department IDs", async () => {
      const targetUser = await prisma.user.create({
        data: {
          firstName: "CrossTenant",
          lastName: "Target",
          email: `cross-tenant-target-${Date.now()}@pin.com`,
          roleId: userRole.id,
          tenantId: SEED.TENANT_ID,
          departments: {
            connect: { id: SEED.DEPT_OPERATIONS },
          },
        },
      });

      const res = await as("admin")
        .put(`/api/v1/users/${targetUser.id}`)
        .send({ departmentIds: [SEED.T2_DEPT_ID] });

      expect(res.status).toBe(400);
      expect(res.text).toContain("invalid for this tenant");

      const unchanged = await prisma.user.findUnique({
        where: { id: targetUser.id },
        include: { departments: true },
      });
      expect(unchanged?.departments.map((d) => d.id)).toEqual([
        SEED.DEPT_OPERATIONS,
      ]);
    });

    it("PUT /:id - unauthenticated request returns 401", async () => {
      const res = await anonymous()
        .put(`/api/v1/users/${SEED.USER_ID}`)
        .send({ firstName: "Hacker" });

      expect(res.status).toBe(401);
    });

    it("PUT /:id - user without users.write cannot update other users", async () => {
      const res = await as("user")
        .put(`/api/v1/users/${SEED.MANAGER_ID}`)
        .send({ firstName: "Unauthorized" });

      expect(res.status).toBe(403);
    });

    it("DELETE /:id - user without users.write cannot delete other users", async () => {
      const res = await as("user").delete(`/api/v1/users/${SEED.MANAGER_ID}`);

      expect(res.status).toBe(403);
    });
  });
});
