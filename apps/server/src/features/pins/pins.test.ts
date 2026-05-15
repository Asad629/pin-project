import { generateTokens } from "@/features/auth/auth.helpers";
import { testApp } from "@/utils/testing/helpers/app";
import { cleanupDatabase } from "@/utils/testing/helpers/cleanup";
import { SEED } from "@/utils/testing/helpers/seed-constants";
import { as } from "@/utils/testing/helpers/test-users";
import { unscopedPrisma as prisma } from "@pin/database";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

describe("Pins Feature", () => {
  let pinsId: string;

  afterAll(async () => {
    await cleanupDatabase();
  });

  beforeAll(async () => {
    const testEquipment = await prisma.equipment.create({
      data: {
        name: "Found leak",
        equipmentType: {
          connect: { id: SEED.EQUIPMENT_TYPE_ID },
        },
        condition: "GOOD",
        createdBy: { connect: { id: SEED.MANAGER_ID } },
        tenant: { connect: { id: SEED.TENANT_ID } },
      },
    });

    const testPins = await prisma.pin.create({
      data: {
        title: "Found leak",
        equipment: { connect: { id: testEquipment.id } },
        status: "TODO",
        department: { connect: { id: SEED.DEPT_OPERATIONS } },
        reportedBy: { connect: { id: SEED.MANAGER_ID } },
        tenant: { connect: { id: SEED.TENANT_ID } },
      },
    });

    pinsId = testPins.id;
  });

  it("POST / - Should create a new one-time pin", async () => {
    const res = await as("admin")
      .post("/api/v1/pins")
      .send({
        title: "Leaking Pipe in Lobby",
        urgent: true,
        departmentId: SEED.DEPT_OPERATIONS,
        reportedById: SEED.MANAGER_ID,
        coordinates: SEED.TEST_COORDINATES,
        levelId: SEED.DEFAULT_LEVEL_IDS[0],
        description: "Water dripping from ceiling",
        isPrivate: false,
        assigneeId: null,
        dueDateTime: new Date().toISOString(),
        recurrenceConfig: {
          isRecurring: false,
          enabled: false,
          time: "12:00",
        },
      });
    expect(res.status).toBe(201);
    expect(res.body.data.title).toBe("Leaking Pipe in Lobby");
  });

  it("POST / - should reject cross-tenant relation IDs", async () => {
    const title = `Cross Tenant Department Attack ${Date.now()}`;
    const res = await as("admin")
      .post("/api/v1/pins")
      .send({
        title,
        urgent: false,
        departmentId: SEED.T2_DEPT_ID,
        reportedById: SEED.MANAGER_ID,
        coordinates: SEED.TEST_COORDINATES,
        levelId: SEED.DEFAULT_LEVEL_IDS[0],
        description: "Attempt to create a tenant 1 pin using a tenant 2 team",
        isPrivate: false,
        assigneeId: null,
        dueDateTime: new Date().toISOString(),
        recurrenceConfig: {
          isRecurring: false,
          enabled: false,
          time: "12:00",
        },
      });

    expect(res.status).toBe(400);
    expect(res.text).toContain("invalid for this tenant");

    const created = await prisma.pin.findFirst({ where: { title } });
    expect(created).toBeNull();
  });

  it("POST / - should reject cross-tenant MappedIn level IDs", async () => {
    const mappedinId = `t2_level_${Date.now()}`;
    const t2Level = await prisma.tenantLevel.create({
      data: {
        tenantId: SEED.TENANT2_ID,
        mappedinId,
        name: "Tenant 2 Level",
        sortOrder: 0,
      },
    });
    const title = `Cross Tenant Level Attack ${Date.now()}`;

    try {
      const res = await as("admin")
        .post("/api/v1/pins")
        .send({
          title,
          urgent: false,
          departmentId: SEED.DEPT_OPERATIONS,
          reportedById: SEED.MANAGER_ID,
          coordinates: SEED.TEST_COORDINATES,
          levelId: mappedinId,
          description: "Attempt to create a tenant 1 pin on a tenant 2 level",
          isPrivate: false,
          assigneeId: null,
          dueDateTime: new Date().toISOString(),
          recurrenceConfig: {
            isRecurring: false,
            enabled: false,
            time: "12:00",
          },
        });

      expect(res.status).toBe(400);
      expect(res.text).toContain("levels are invalid for this tenant");

      const created = await prisma.pin.findFirst({ where: { title } });
      expect(created).toBeNull();
    } finally {
      await prisma.tenantLevel.deleteMany({ where: { id: t2Level.id } });
    }
  });

  describe("GET /map", () => {
    it("should return pins for a specific level", async () => {
      const res = await as("admin").get(
        `/api/v1/pins/map?levelId=${SEED.DEFAULT_LEVEL_IDS[0]}`,
      );

      expect(res.status).toBe(200);
      expect(res.body.meta).toHaveProperty("counts");
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it("should throw 400 if levelId is missing", async () => {
      const res = await as("admin").get("/api/v1/pins/map");
      expect(res.status).toBe(400);
      expect(res.text).toContain("levelId is required");
    });
  });

  describe("GET /list", () => {
    it("should handle simple pin list (handleSimplePinList)", async () => {
      const res = await as("admin").get("/api/v1/pins/list?showGroups=false");

      expect(res.status).toBe(200);
    });

    it("should handle completed pins (handleNonActiveList)", async () => {
      const res = await as("admin").get("/api/v1/pins/list?isCompleted=true");

      expect(res.status).toBe(200);
    });
  });

  describe("PATCH /:id - field updates", () => {
    it("should update simple fields", async () => {
      const res = await as("admin").patch(`/api/v1/pins/${pinsId}`).send({
        title: "Updated Leak Title",
        description: "Updated description",
        urgent: true,
      });
      expect(res.status).toBe(200);
      expect(res.body.data.title).toBe("Updated Leak Title");
      expect(res.body.data.urgent).toBe(true);
    });

    it("should link tenant equipment", async () => {
      const equipment = await prisma.equipment.create({
        data: {
          name: `Pin Link Equipment ${Date.now()}`,
          equipmentTypeId: SEED.EQUIPMENT_TYPE_ID,
          condition: "GOOD",
          createdById: SEED.MANAGER_ID,
          tenantId: SEED.TENANT_ID,
        },
      });

      const res = await as("admin")
        .patch(`/api/v1/pins/${pinsId}`)
        .send({ equipmentId: equipment.id });

      expect(res.status).toBe(200);
      expect(res.body.data.equipmentId).toBe(equipment.id);
    });

    it("should ignore status in PATCH body (stripped by schema)", async () => {
      await as("admin")
        .post(`/api/v1/pins/${pinsId}/status`)
        .send({ status: "TODO" });
      const res = await as("admin")
        .patch(`/api/v1/pins/${pinsId}`)
        .send({ status: "IN_PROGRESS" });
      expect(res.status).toBe(200);

      const verify = await prisma.pin.findUnique({ where: { id: pinsId } });
      expect(verify?.status).toBe("TODO");
    });

    it("should ignore assigneeId in PATCH body (stripped by schema)", async () => {
      const before = await prisma.pin.findUnique({ where: { id: pinsId } });
      const res = await as("admin")
        .patch(`/api/v1/pins/${pinsId}`)
        .send({ assigneeId: SEED.USER_ID });
      expect(res.status).toBe(200);

      const after = await prisma.pin.findUnique({ where: { id: pinsId } });
      expect(after?.assigneeId).toBe(before?.assigneeId);
    });

    it("should ignore checklistItems in PATCH body (stripped by schema)", async () => {
      const res = await as("admin")
        .patch(`/api/v1/pins/${pinsId}`)
        .send({ checklistItems: ["unexpected checklist item"] });
      expect(res.status).toBe(200);

      const items = await prisma.checklistItem.findMany({
        where: { pinId: pinsId },
      });
      expect(items).toHaveLength(0);
    });
  });

  describe("POST /:id/status - status transitions", () => {
    it("should change status to IN_PROGRESS", async () => {
      const res = await as("admin")
        .post(`/api/v1/pins/${pinsId}/status`)
        .send({ status: "IN_PROGRESS" });
      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe("IN_PROGRESS");
    });

    it("should change status to BLOCKED", async () => {
      const res = await as("admin")
        .post(`/api/v1/pins/${pinsId}/status`)
        .send({ status: "BLOCKED" });
      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe("BLOCKED");
    });

    it("should return same pin when status unchanged", async () => {
      const res = await as("admin")
        .post(`/api/v1/pins/${pinsId}/status`)
        .send({ status: "BLOCKED" });
      expect(res.status).toBe(200);
    });

    it("should reject invalid status", async () => {
      const res = await as("admin")
        .post(`/api/v1/pins/${pinsId}/status`)
        .send({ status: "INVALID" });
      expect(res.status).toBe(400);
    });

    it("should reject missing status", async () => {
      const res = await as("admin")
        .post(`/api/v1/pins/${pinsId}/status`)
        .send({});
      expect(res.status).toBe(400);
    });

    it("should return 404 for nonexistent pin", async () => {
      const res = await as("admin")
        .post("/api/v1/pins/00000000-0000-0000-0000-000000000000/status")
        .send({ status: "TODO" });
      expect(res.status).toBe(404);
    });

    it("should reset back to TODO", async () => {
      const res = await as("admin")
        .post(`/api/v1/pins/${pinsId}/status`)
        .send({ status: "TODO" });
      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe("TODO");
    });
  });

  describe("POST /:id/assign - reassignment", () => {
    it("should assign to a user", async () => {
      const res = await as("admin")
        .post(`/api/v1/pins/${pinsId}/assign`)
        .send({ assigneeId: SEED.USER_ID, departmentId: SEED.DEPT_OPERATIONS });
      expect(res.status).toBe(200);
      expect(res.body.data.assigneeId).toBe(SEED.USER_ID);
    });

    it("should unassign (department only)", async () => {
      const res = await as("admin")
        .post(`/api/v1/pins/${pinsId}/assign`)
        .send({ assigneeId: null, departmentId: SEED.DEPT_OPERATIONS });
      expect(res.status).toBe(200);
      expect(res.body.data.assigneeId).toBeNull();
    });

    it("should reject missing departmentId", async () => {
      const res = await as("admin")
        .post(`/api/v1/pins/${pinsId}/assign`)
        .send({ assigneeId: SEED.USER_ID });
      expect(res.status).toBe(400);
    });

    it("should return 404 for nonexistent department", async () => {
      const res = await as("admin").post(`/api/v1/pins/${pinsId}/assign`).send({
        assigneeId: null,
        departmentId: "00000000-0000-0000-0000-000000000000",
      });
      expect(res.status).toBe(404);
    });

    it("should return 404 for nonexistent pin", async () => {
      const res = await as("admin")
        .post("/api/v1/pins/00000000-0000-0000-0000-000000000000/assign")
        .send({
          assigneeId: SEED.USER_ID,
          departmentId: SEED.DEPT_OPERATIONS,
        });
      expect(res.status).toBe(404);
    });
  });

  describe("POST /:id/resolve and mark-complete", () => {
    it("POST /:id/resolve - should resolve the pin", async () => {
      const res = await as("admin")
        .post(`/api/v1/pins/${pinsId}/resolve`)
        .send({
          noteContent: "Fixed the leak with a new valve",
          timeSpentMinutes: 30,
        });
      expect(res.status).toBe(204);

      const verify = await prisma.pin.findUnique({ where: { id: pinsId } });
      expect(verify?.status).toBe("COMPLETE");
    });

    it("should reopen after resolve via status endpoint", async () => {
      await as("admin")
        .post(`/api/v1/pins/${pinsId}/status`)
        .send({ status: "TODO" });

      const verify = await prisma.pin.findUnique({ where: { id: pinsId } });
      expect(verify?.status).toBe("TODO");
    });
  });

  it("GET /search - Should search pins by query", async () => {
    const res = await as("admin").get("/api/v1/pins/search?q=Leaking");
    expect(res.status).toBe(200);
  });

  it("GET /id - Should search pins by query", async () => {
    const res = await as("admin").get(`/api/v1/pins/${pinsId}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toBeDefined();
  });

  it("GET /id - Should return error if pin non existent", async () => {
    const res = await as("admin").get("/api/v1/pins/test");
    expect(res.status).toBe(404);
    expect(res.text).toContain("Pin not found");
  });

  it("DELETE /:id - Should remove the pin", async () => {
    const res = await as("admin").delete(`/api/v1/pins/${pinsId}`);

    expect(res.status).toBe(204);

    const check = await prisma.pin.findUnique({ where: { id: pinsId } });
    expect(check?.deletedAt).not.toBeNull();
  });

  it("POST /bulk-restore - Should restore a soft-deleted pin", async () => {
    const res = await as("admin")
      .post("/api/v1/pins/bulk-restore")
      .send({ pinIds: [pinsId] });

    expect(res.status).toBe(200);
    expect(res.body.data.restoredCount).toBe(1);

    const check = await prisma.pin.findUnique({ where: { id: pinsId } });
    expect(check?.deletedAt).toBeNull();
  });

  describe("Permission enforcement", () => {
    it("POST / - user without pins.write gets 403", async () => {
      const readOnlyRole =
        (await prisma.role.findFirst({
          where: { tenantId: SEED.TENANT_ID, name: "Read Only" },
        })) ??
        (await prisma.role.create({
          data: {
            name: "Read Only",
            tenantId: SEED.TENANT_ID,
            permissions: ["pins.read"],
            scope: "TEAMS",
          },
        }));
      const readOnlyUser = await prisma.user.create({
        data: {
          firstName: "Read",
          lastName: "Only",
          email: `read-only-${Date.now()}@pin.com`,
          roleId: readOnlyRole.id,
          tenantId: SEED.TENANT_ID,
          departments: { connect: { id: SEED.DEPT_OPERATIONS } },
        },
      });
      const { accessToken } = generateTokens({
        id: readOnlyUser.id,
        tenantId: SEED.TENANT_ID,
        roleId: readOnlyRole.id,
        scope: readOnlyRole.scope,
        permissions: readOnlyRole.permissions as string[],
      });

      const res = await request(testApp)
        .post("/api/v1/pins")
        .set("Authorization", `Bearer ${accessToken}`)
        .send({
          title: "Unauthorized Pin",
          urgent: false,
          departmentId: SEED.DEPT_OPERATIONS,
          reportedById: readOnlyUser.id,
          coordinates: SEED.TEST_COORDINATES,
          levelId: SEED.DEFAULT_LEVEL_IDS[0],
          isPrivate: false,
          assigneeId: null,
          dueDateTime: new Date().toISOString(),
          recurrenceConfig: {
            isRecurring: false,
            enabled: false,
            time: "12:00",
          },
        });

      expect(res.status).toBe(403);
    });
  });
});
