import { generateRecurringPins } from "@/features/series/cron/recurring-pins";
import { runWithTenant } from "@/lib/tenantContext";
import { cleanupDatabase } from "@/utils/testing/helpers/cleanup";
import { SEED } from "@/utils/testing/helpers/seed-constants";
import { as } from "@/utils/testing/helpers/test-users";
import { unscopedPrisma as prisma } from "@pin/database";
import { afterAll, describe, expect, it } from "vitest";

describe("Recurrence Lifecycle", () => {
  afterAll(async () => {
    await cleanupDatabase();
  });

  it("should create a recurrence directly (no parent pin) for future-start recurring pin", async () => {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 7);
    const media = await prisma.media.create({
      data: {
        url: `https://example.com/recurring-ai-${Date.now()}.jpg`,
        fileName: "recurring-ai.jpg",
        mimeType: "image/jpeg",
        uploadedById: SEED.MANAGER_ID,
        tenantId: SEED.TENANT_ID,
      },
    });

    const createRes = await as("admin")
      .post("/api/v1/pins")
      .send({
        title: "Recurring Pin - Lifecycle Test",
        urgent: false,
        departmentId: SEED.DEPT_OPERATIONS,
        reportedById: SEED.MANAGER_ID,
        coordinates: SEED.TEST_COORDINATES,
        levelId: SEED.DEFAULT_LEVEL_IDS[0],
        isPrivate: false,
        assigneeId: null,
        dueDateTime: null,
        mediaIds: [media.id],
        checklistItems: ["Review posted inspection checklist"],
        aiAssisted: true,
        aiModel: "test-vision-model",
        recurrenceConfig: {
          enabled: true,
          frequency: "DAILY",
          time: "09:00",
          firstOccurrenceDate: futureDate.toISOString(),
          endDateTime: null,
          timezone: SEED.DEFAULT_TIMEZONE,
        },
      });

    expect(createRes.status).toBe(201);
    const result = createRes.body.data;
    expect(result.type).toBe("recurrence");
    expect(result.recurrenceId).toBeDefined();

    const recurrence = await prisma.pinRecurrence.findUnique({
      where: { id: result.recurrenceId },
      include: { media: true, checklistItems: true },
    });

    expect(recurrence).not.toBeNull();
    expect(recurrence!.active).toBe(true);
    expect(recurrence!.title).toBe("Recurring Pin - Lifecycle Test");
    expect(recurrence!.aiAssisted).toBe(true);
    expect(recurrence!.aiModel).toBe("test-vision-model");
    expect(recurrence!.media).toHaveLength(1);
    expect(recurrence!.media[0].mediaId).toBe(media.id);
    expect(recurrence!.checklistItems.map((item) => item.text)).toEqual([
      "Review posted inspection checklist",
    ]);
  });

  it("should create a recurrence for EVERY_3_MONTHS frequency", async () => {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 1);

    const createRes = await as("admin")
      .post("/api/v1/pins")
      .send({
        title: "Quarterly PM: Test Equipment",
        urgent: false,
        departmentId: SEED.DEPT_OPERATIONS,
        reportedById: SEED.MANAGER_ID,
        coordinates: SEED.TEST_COORDINATES,
        levelId: SEED.DEFAULT_LEVEL_IDS[0],
        isPrivate: false,
        assigneeId: null,
        dueDateTime: null,
        recurrenceConfig: {
          enabled: true,
          frequency: "EVERY_3_MONTHS",
          time: "00:00",
          firstOccurrenceDate: futureDate.toISOString(),
          daysToComplete: 30,
          endDateTime: null,
          timezone: SEED.DEFAULT_TIMEZONE,
        },
      });

    expect(createRes.status).toBe(201);
    const result = createRes.body.data;
    expect(result.type).toBe("recurrence");
    expect(result.recurrenceId).toBeDefined();

    const recurrence = await prisma.pinRecurrence.findUnique({
      where: { id: result.recurrenceId },
    });

    expect(recurrence).not.toBeNull();
    expect(recurrence!.active).toBe(true);
    expect(recurrence!.frequency).toBe("EVERY_3_MONTHS");
    expect(recurrence!.daysToComplete).toBe(30);
  });

  it("should create a child pin immediately for present-start recurring pin", async () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    const createRes = await as("admin")
      .post("/api/v1/pins")
      .send({
        title: "Recurring Pin - Immediate Start",
        urgent: false,
        departmentId: SEED.DEPT_OPERATIONS,
        reportedById: SEED.MANAGER_ID,
        coordinates: SEED.TEST_COORDINATES,
        levelId: SEED.DEFAULT_LEVEL_IDS[0],
        isPrivate: false,
        assigneeId: null,
        dueDateTime: null,
        aiAssisted: true,
        aiModel: "test-immediate-model",
        recurrenceConfig: {
          enabled: true,
          frequency: "DAILY",
          time: "09:00",
          firstOccurrenceDate: yesterday.toISOString(),
          endDateTime: null,
          timezone: SEED.DEFAULT_TIMEZONE,
        },
      });

    expect(createRes.status).toBe(201);
    const result = createRes.body.data;
    expect(result.status).toBe("TODO");
    expect(result.recurrenceId).toBeDefined();

    const childPin = await prisma.pin.findUnique({
      where: { id: result.id },
    });

    expect(childPin!.aiAssisted).toBe(true);
    expect(childPin!.aiModel).toBe("test-immediate-model");
  });

  it("should propagate AI metadata, media, and checklist to scheduled recurring children", async () => {
    const tenant = await prisma.tenant.findUnique({
      where: { id: SEED.TENANT_ID },
    });
    expect(tenant).not.toBeNull();

    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 7);
    const media = await prisma.media.create({
      data: {
        url: `https://example.com/scheduled-recurring-ai-${Date.now()}.jpg`,
        fileName: "scheduled-recurring-ai.jpg",
        mimeType: "image/jpeg",
        uploadedById: SEED.MANAGER_ID,
        tenantId: SEED.TENANT_ID,
      },
    });

    const createRes = await as("admin")
      .post("/api/v1/pins")
      .send({
        title: "Scheduled AI Recurring Pin",
        urgent: false,
        departmentId: SEED.DEPT_OPERATIONS,
        reportedById: SEED.MANAGER_ID,
        coordinates: SEED.TEST_COORDINATES,
        levelId: SEED.DEFAULT_LEVEL_IDS[0],
        isPrivate: false,
        assigneeId: null,
        dueDateTime: null,
        mediaIds: [media.id],
        checklistItems: [
          "Verify inspection form contents",
          "Record completed checklist items",
        ],
        aiAssisted: true,
        aiModel: "test-scheduled-model",
        recurrenceConfig: {
          enabled: true,
          frequency: "DAILY",
          time: "09:00",
          firstOccurrenceDate: futureDate.toISOString(),
          endDateTime: null,
          timezone: SEED.DEFAULT_TIMEZONE,
        },
      });

    expect(createRes.status).toBe(201);
    const recurrenceId = createRes.body.data.recurrenceId;
    expect(recurrenceId).toBeDefined();

    const overdueOccurrence = new Date();
    overdueOccurrence.setMinutes(overdueOccurrence.getMinutes() - 5);
    await prisma.pinRecurrence.update({
      where: { id: recurrenceId },
      data: { nextOccurrence: overdueOccurrence },
    });

    await runWithTenant(tenant!, async () => {
      await generateRecurringPins();
    });

    const childPin = await prisma.pin.findFirst({
      where: { recurrenceId, title: "Scheduled AI Recurring Pin" },
      include: {
        media: true,
        checklistItems: { orderBy: { position: "asc" } },
      },
    });

    expect(childPin).not.toBeNull();
    expect(childPin!.aiAssisted).toBe(true);
    expect(childPin!.aiModel).toBe("test-scheduled-model");
    expect(childPin!.media.map((item) => item.id)).toEqual([media.id]);
    expect(childPin!.checklistItems.map((item) => item.text)).toEqual([
      "Verify inspection form contents",
      "Record completed checklist items",
    ]);
  });

  it("should deactivate recurrence when child pin updated with recurrenceConfig.enabled=false", async () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    const createRes = await as("admin")
      .post("/api/v1/pins")
      .send({
        title: "Recurring Pin - Deactivation Test",
        urgent: false,
        departmentId: SEED.DEPT_OPERATIONS,
        reportedById: SEED.MANAGER_ID,
        coordinates: SEED.TEST_COORDINATES,
        levelId: SEED.DEFAULT_LEVEL_IDS[0],
        isPrivate: false,
        assigneeId: null,
        dueDateTime: null,
        recurrenceConfig: {
          enabled: true,
          frequency: "DAILY",
          time: "09:00",
          firstOccurrenceDate: yesterday.toISOString(),
          endDateTime: null,
          timezone: SEED.DEFAULT_TIMEZONE,
        },
      });

    expect(createRes.status).toBe(201);
    const childPin = createRes.body.data;
    expect(childPin.recurrenceId).toBeDefined();

    const recurrenceBefore = await prisma.pinRecurrence.findUnique({
      where: { id: childPin.recurrenceId },
    });
    expect(recurrenceBefore!.active).toBe(true);

    const disableRes = await as("admin")
      .patch(`/api/v1/pins/${childPin.id}`)
      .send({
        recurrenceConfig: {
          enabled: false,
          frequency: "DAILY",
          time: "09:00",
        },
      });

    expect(disableRes.status).toBe(200);

    const recurrenceAfter = await prisma.pinRecurrence.findUnique({
      where: { id: childPin.recurrenceId },
    });
    expect(recurrenceAfter!.active).toBe(false);
  });
});
