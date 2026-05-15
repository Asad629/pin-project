import { createTestEquipment } from "@/utils/testing/factories/equipment";
import { createTestPin } from "@/utils/testing/factories/pin";
import {
  cleanupDatabase,
  cleanupTestDepartments,
  cleanupTestEquipment,
} from "@/utils/testing/helpers/cleanup";
import { SEED } from "@/utils/testing/helpers/seed-constants";
import { as } from "@/utils/testing/helpers/test-users";
import { getRandomName } from "@/utils/testing/helpers/utils";
import { unscopedPrisma as prisma } from "@pin/database";
import { afterAll, describe, expect, it, vi } from "vitest";

vi.mock("@/features/media/media-utils", () => ({
  uploadSvg: vi.fn().mockResolvedValue("https://s3.mock/icon.svg"),
}));

vi.mock("@/features/pins/services/seriesCount", () => ({
  addSeriesInstanceCounts: vi
    .fn()
    .mockImplementation((_prisma, pins) =>
      Promise.resolve(pins.map((p: any) => ({ ...p, seriesCount: 5 }))),
    ),
}));

vi.mock("@/features/chat/streamClient", () => ({
  syncDepartmentChat: vi.fn().mockResolvedValue(undefined),
  deleteDepartmentChannel: vi.fn().mockResolvedValue(undefined),
  getOrCreatePinChannel: vi.fn().mockResolvedValue(undefined),
  syncPinChat: vi.fn().mockResolvedValue(undefined),
  softDeletePinChannel: vi.fn().mockResolvedValue(undefined),
  restorePinChannel: vi.fn().mockResolvedValue(undefined),
  streamServerClient: {
    channel: vi.fn().mockReturnValue({
      query: vi.fn().mockResolvedValue({ members: {} }),
      sendMessage: vi.fn().mockResolvedValue(undefined),
    }),
  },
}));

describe("Departments", () => {
  let createdDeptId: string;
  let createdDeptName: string;

  afterAll(async () => {
    await cleanupDatabase();
    await cleanupTestEquipment();
    await cleanupTestDepartments();
  });

  describe("POST /", () => {
    it("should create a department with SVG upload", async () => {
      createdDeptName = getRandomName("Test");
      const payload = {
        name: createdDeptName,
        svgIcon: [
          {
            name: "test.svg",
            type: "image/svg+xml",
            base64Data: "...",
            sizeBytes: 123,
          },
        ],
      };

      const res = await as("admin").post("/api/v1/departments").send(payload);

      expect(res.status).toBe(201);
      expect(res.body.data).toMatchObject({
        name: createdDeptName,
        icon: "https://s3.mock/icon.svg",
      });
      expect(res.body.data.id).toBeTypeOf("string");
      createdDeptId = res.body.data.id;
    });

    it("should create a department without SVG", async () => {
      const name = getRandomName("NoIcon");
      const res = await as("admin").post("/api/v1/departments").send({
        name,
      });

      expect(res.status).toBe(201);
      expect(res.body.data.name).toBe(name);
      expect(res.body.data.icon).toBeNull();
    });

    it("should return 409 when name already exists", async () => {
      const res = await as("admin").post("/api/v1/departments").send({
        name: createdDeptName,
      });

      expect(res.status).toBe(409);
      expect(res.text).toContain("A team with this name already exists");
    });
  });

  describe("GET /", () => {
    it("should return all departments with users", async () => {
      const res = await as("admin").get("/api/v1/departments");

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThan(0);

      const dept = res.body.data[0];
      expect(dept).toHaveProperty("id");
      expect(dept).toHaveProperty("name");
      expect(dept).toHaveProperty("users");
    });

    it("should include the newly created department", async () => {
      const res = await as("admin").get("/api/v1/departments");
      const found = res.body.data.find((d: any) => d.id === createdDeptId);

      expect(found).toBeDefined();
      expect(found.name).toBe(createdDeptName);
    });
  });

  describe("GET /:id", () => {
    it("should return department with counts and users", async () => {
      const res = await as("admin").get(
        `/api/v1/departments/${SEED.DEPT_SECURITY}`,
      );

      expect(res.status).toBe(200);
      expect(res.body.data.id).toBe(SEED.DEPT_SECURITY);
      expect(res.body.data).toHaveProperty("name");
      expect(res.body.data).toHaveProperty("pinsCount");
      expect(res.body.data).toHaveProperty("equipmentCount");
      expect(res.body.data).toHaveProperty("users");
    });

    it("should return 404 for non-existent ID", async () => {
      const res = await as("admin").get(`/api/v1/departments/${SEED.FAKE_ID}`);

      expect(res.status).toBe(404);
      expect(res.text).toContain("Department not found");
    });
  });

  describe("GET /:id/pins", () => {
    it("should return pins assigned to department", async () => {
      const pinRes = await createTestPin({ departmentId: createdDeptId });
      expect(pinRes.status).toBe(201);

      const res = await as("admin").get(
        `/api/v1/departments/${createdDeptId}/pins`,
      );

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThan(0);
      expect(res.body.meta.totalCount).toBeGreaterThan(0);
      expect(res.body.data[0]).toHaveProperty("department");
      expect(res.body.data[0]).toHaveProperty("reportedBy");
    });

    it("should respect limit query param", async () => {
      const res = await as("admin").get(
        `/api/v1/departments/${SEED.DEPT_OPERATIONS}/pins?limit=1`,
      );

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.meta.totalCount).toBeGreaterThanOrEqual(1);
    });

    it("should return 404 for non-existent department", async () => {
      const res = await as("admin").get(
        `/api/v1/departments/${SEED.FAKE_ID}/pins`,
      );

      expect(res.status).toBe(404);
    });
  });

  describe("GET /:id/equipment", () => {
    it("should return equipment assigned to department", async () => {
      const equipRes = await createTestEquipment({
        departmentIds: [createdDeptId],
      });
      expect(equipRes.status).toBe(201);

      const res = await as("admin").get(
        `/api/v1/departments/${createdDeptId}/equipment`,
      );

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThan(0);
      expect(res.body.meta.totalCount).toBeGreaterThan(0);
      expect(res.body.data[0]).toHaveProperty("equipmentType");
      expect(res.body.data[0]).toHaveProperty("manufacturer");
    });

    it("should return 404 for non-existent department", async () => {
      const res = await as("admin").get(
        `/api/v1/departments/${SEED.FAKE_ID}/equipment`,
      );

      expect(res.status).toBe(404);
      expect(res.text).toContain("Department not found");
    });
  });

  describe("PUT /:id", () => {
    it("should update department name", async () => {
      const newName = getRandomName("Updated");
      const res = await as("admin")
        .put(`/api/v1/departments/${createdDeptId}`)
        .send({ name: newName });

      expect(res.status).toBe(200);
      expect(res.body.data.name).toBe(newName);
      expect(res.body.data.id).toBe(createdDeptId);
      createdDeptName = newName;
    });

    it("should update with SVG icon", async () => {
      const res = await as("admin")
        .put(`/api/v1/departments/${createdDeptId}`)
        .send({
          svgIcon: [
            {
              name: "updated.svg",
              type: "image/svg+xml",
              base64Data: "...",
              sizeBytes: 456,
            },
          ],
        });

      expect(res.status).toBe(200);
      expect(res.body.data.icon).toBe("https://s3.mock/icon.svg");
    });

    it("should return 400 if body is empty", async () => {
      const res = await as("admin")
        .put(`/api/v1/departments/${createdDeptId}`)
        .send({});

      expect(res.status).toBe(400);
    });
  });

  describe("DELETE /:id", () => {
    it("should soft delete department and verify removal from reads", async () => {
      const recurrence = await prisma.pinRecurrence.create({
        data: {
          title: "Department delete recurrence",
          frequency: "DAILY",
          timeOfDay: "09:00",
          startDateTime: new Date(),
          nextOccurrence: new Date(),
          department: { connect: { id: createdDeptId } },
          createdBy: { connect: { id: SEED.MANAGER_ID } },
          tenant: { connect: { id: SEED.TENANT_ID } },
        },
      });

      const res = await as("admin").delete(
        `/api/v1/departments/${createdDeptId}`,
      );

      expect(res.status).toBe(204);

      const check = await prisma.department.findUnique({
        where: { id: createdDeptId },
      });
      expect(check?.deletedAt).not.toBeNull();

      const recurrenceAfterDelete = await prisma.pinRecurrence.findUnique({
        where: { id: recurrence.id },
      });
      expect(recurrenceAfterDelete?.departmentId).toBeNull();

      const getRes = await as("admin").get(
        `/api/v1/departments/${createdDeptId}`,
      );
      expect(getRes.status).toBe(404);
    });
  });
});
