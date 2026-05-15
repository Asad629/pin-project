import { cleanupDatabase } from "@/utils/testing/helpers/cleanup";
import { SEED } from "@/utils/testing/helpers/seed-constants";
import { as } from "@/utils/testing/helpers/test-users";
import { unscopedPrisma as prisma } from "@pin/database";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

describe("Checklist tenantId scoping", () => {
  let pinId: string;

  beforeAll(async () => {
    const res = await as("admin")
      .post("/api/v1/pins")
      .send({
        title: "Checklist TenantId Test Pin",
        urgent: false,
        departmentId: SEED.DEPT_OPERATIONS,
        reportedById: SEED.MANAGER_ID,
        coordinates: SEED.TEST_COORDINATES,
        levelId: SEED.DEFAULT_LEVEL_IDS[0],
        isPrivate: false,
        assigneeId: null,
        dueDateTime: new Date().toISOString(),
        checklistItems: ["Item A", "Item B", "Item C"],
        recurrenceConfig: {
          isRecurring: false,
          enabled: false,
          time: "12:00",
        },
      });

    expect(res.status).toBe(201);
    pinId = res.body.data.id;
  });

  afterAll(async () => {
    await cleanupDatabase();
  });

  it("should set tenantId on checklist items created via pin create", async () => {
    const items = await prisma.checklistItem.findMany({
      where: { pinId },
    });

    expect(items).toHaveLength(3);
    for (const item of items) {
      expect(item.tenantId).toBe(SEED.TENANT_ID);
    }
  });

  it("should set tenantId on checklist items created via POST /checklist", async () => {
    const res = await as("admin").post("/api/v1/checklist").send({
      pinId,
      text: "Manually added item",
      position: 3,
    });

    expect(res.status).toBe(201);

    const item = await prisma.checklistItem.findUnique({
      where: { id: res.body.data.id },
    });

    expect(item).not.toBeNull();
    expect(item!.tenantId).toBe(SEED.TENANT_ID);
  });

  it("should set tenantId on checklist items created via bulk endpoint", async () => {
    const res = await as("admin")
      .put(`/api/v1/checklist/bulk/${pinId}`)
      .send({
        create: [
          { text: "Bulk item 1", position: 10 },
          { text: "Bulk item 2", position: 11 },
        ],
        update: [],
        delete: [],
      });

    expect(res.status).toBe(200);

    const bulkItems = await prisma.checklistItem.findMany({
      where: { pinId, text: { startsWith: "Bulk item" } },
    });

    expect(bulkItems).toHaveLength(2);
    for (const item of bulkItems) {
      expect(item.tenantId).toBe(SEED.TENANT_ID);
    }
  });

  it("should toggle checklist item via PUT /checklist/:id", async () => {
    const items = await prisma.checklistItem.findMany({
      where: { pinId },
      take: 1,
    });
    const itemId = items[0].id;

    const res = await as("admin").put(`/api/v1/checklist/${itemId}`).send({
      done: true,
    });

    expect(res.status).toBe(200);
    expect(res.body.data.done).toBe(true);
    expect(res.body.data.tenantId).toBe(SEED.TENANT_ID);
  });
});

describe("Recurring pin checklist tenantId", () => {
  let recurrenceId: string;
  let childPinId: string;

  afterAll(async () => {
    await cleanupDatabase();
  });

  it("should set tenantId on checklist items from recurring pin creation", async () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    const res = await as("admin")
      .post("/api/v1/pins")
      .send({
        title: "Recurring Checklist TenantId Test",
        urgent: false,
        departmentId: SEED.DEPT_OPERATIONS,
        reportedById: SEED.MANAGER_ID,
        coordinates: SEED.TEST_COORDINATES,
        levelId: SEED.DEFAULT_LEVEL_IDS[0],
        isPrivate: false,
        assigneeId: null,
        dueDateTime: null,
        checklistItems: ["Recurring check 1", "Recurring check 2"],
        recurrenceConfig: {
          enabled: true,
          frequency: "DAILY",
          time: "09:00",
          firstOccurrenceDate: yesterday.toISOString(),
          endDateTime: null,
          timezone: SEED.DEFAULT_TIMEZONE,
        },
      });

    expect(res.status).toBe(201);
    childPinId = res.body.data.id;
    recurrenceId = res.body.data.recurrenceId;
    expect(recurrenceId).toBeDefined();

    const items = await prisma.checklistItem.findMany({
      where: { pinId: childPinId },
    });

    expect(items.length).toBeGreaterThanOrEqual(2);
    for (const item of items) {
      expect(item.tenantId).toBe(SEED.TENANT_ID);
    }
  });
});
