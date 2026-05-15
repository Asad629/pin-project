import { cleanupDatabase } from "@/utils/testing/helpers/cleanup";
import { SEED } from "@/utils/testing/helpers/seed-constants";
import { as } from "@/utils/testing/helpers/test-users";
import { unscopedPrisma as prisma } from "@pin/database";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

describe("Clone Series - should inherit scheduling settings from source (forward model)", () => {
  afterAll(async () => {
    await cleanupDatabase();
  });

  describe("daysToComplete inheritance", () => {
    let sourceRecurrenceId: string;

    beforeAll(async () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 7);

      const createRes = await as("admin")
        .post("/api/v1/pins")
        .send({
          title: "Quarterly PM: Source Equipment",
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
      expect(createRes.body.data.type).toBe("recurrence");
      sourceRecurrenceId = createRes.body.data.recurrenceId;

      const sourceRecurrence = await prisma.pinRecurrence.findUnique({
        where: { id: sourceRecurrenceId },
      });
      expect(sourceRecurrence).not.toBeNull();
      expect(sourceRecurrence!.daysToComplete).toBe(30);
    });

    it("should inherit daysToComplete when client omits the field", async () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 14);

      const cloneRes = await as("admin")
        .post(`/api/v1/series/${sourceRecurrenceId}/clone`)
        .send({
          title: "Quarterly PM: Cloned Equipment",
          recurrence: {
            frequency: "EVERY_3_MONTHS",
            time: "00:00",
            firstOccurrenceDate: futureDate.toISOString(),
            endDateTime: null,
            timezone: SEED.DEFAULT_TIMEZONE,
          },
        });

      expect(cloneRes.status).toBe(201);
      const result = cloneRes.body.data;
      expect(result.type).toBe("recurrence");

      const recurrenceId = result.recurrenceId;
      const cloneRecurrence = await prisma.pinRecurrence.findUnique({
        where: { id: recurrenceId },
      });

      expect(cloneRecurrence).not.toBeNull();
      expect(cloneRecurrence!.daysToComplete).toBe(30);

      const children = await prisma.pin.findMany({
        where: { recurrenceId },
      });
      expect(children).toHaveLength(0);
    });

    it("should allow clone to explicitly set daysToComplete=0", async () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 14);

      const cloneRes = await as("admin")
        .post(`/api/v1/series/${sourceRecurrenceId}/clone`)
        .send({
          title: "Quarterly PM: Clone With Explicit Zero",
          recurrence: {
            frequency: "EVERY_3_MONTHS",
            time: "00:00",
            firstOccurrenceDate: futureDate.toISOString(),
            daysToComplete: 0,
            endDateTime: null,
            timezone: SEED.DEFAULT_TIMEZONE,
          },
        });

      expect(cloneRes.status).toBe(201);
      const result = cloneRes.body.data;

      const recurrenceId = result.recurrenceId;
      const cloneRecurrence = await prisma.pinRecurrence.findUnique({
        where: { id: recurrenceId },
      });

      expect(cloneRecurrence).not.toBeNull();
      expect(cloneRecurrence!.daysToComplete).toBe(0);
    });
  });

  describe("EVERY_6_MONTHS frequency inheritance", () => {
    let sourceRecurrenceId: string;

    beforeAll(async () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 7);

      const createRes = await as("admin")
        .post("/api/v1/pins")
        .send({
          title: "Semi-Annual PM: Source Equipment",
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
            frequency: "EVERY_6_MONTHS",
            time: "00:00",
            firstOccurrenceDate: futureDate.toISOString(),
            daysToComplete: 45,
            endDateTime: null,
            timezone: SEED.DEFAULT_TIMEZONE,
          },
        });

      expect(createRes.status).toBe(201);
      sourceRecurrenceId = createRes.body.data.recurrenceId;
    });

    it("should inherit daysToComplete for EVERY_6_MONTHS clones", async () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 14);

      const cloneRes = await as("admin")
        .post(`/api/v1/series/${sourceRecurrenceId}/clone`)
        .send({
          title: "Semi-Annual PM: Cloned Equipment",
          recurrence: {
            frequency: "EVERY_6_MONTHS",
            time: "00:00",
            firstOccurrenceDate: futureDate.toISOString(),
            endDateTime: null,
            timezone: SEED.DEFAULT_TIMEZONE,
          },
        });

      expect(cloneRes.status).toBe(201);
      const result = cloneRes.body.data;

      const recurrenceId = result.recurrenceId;
      const cloneRecurrence = await prisma.pinRecurrence.findUnique({
        where: { id: recurrenceId },
      });

      expect(cloneRecurrence).not.toBeNull();
      expect(cloneRecurrence!.daysToComplete).toBe(45);
    });
  });

  describe("clone from future-start series (no child pins)", () => {
    let sourceRecurrenceId: string;

    beforeAll(async () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 30);

      const createRes = await as("admin")
        .post("/api/v1/pins")
        .send({
          title: "Quarterly PM: Future Start Clone Test",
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
            daysToComplete: 14,
            endDateTime: null,
            timezone: SEED.DEFAULT_TIMEZONE,
          },
        });

      expect(createRes.status).toBe(201);
      expect(createRes.body.data.type).toBe("recurrence");
      sourceRecurrenceId = createRes.body.data.recurrenceId;

      const children = await prisma.pin.findMany({
        where: { recurrenceId: sourceRecurrenceId },
      });
      expect(children).toHaveLength(0);
    });

    it("should clone from recurrence template even with no child pins", async () => {
      const cloneFuture = new Date();
      cloneFuture.setDate(cloneFuture.getDate() + 60);

      const cloneRes = await as("admin")
        .post(`/api/v1/series/${sourceRecurrenceId}/clone`)
        .send({
          title: "Quarterly PM: Cloned From Future Start",
          recurrence: {
            frequency: "EVERY_3_MONTHS",
            time: "00:00",
            firstOccurrenceDate: cloneFuture.toISOString(),
            endDateTime: null,
            timezone: SEED.DEFAULT_TIMEZONE,
          },
        });

      expect(cloneRes.status).toBe(201);
      const result = cloneRes.body.data;
      expect(result.type).toBe("recurrence");

      const recurrenceId = result.recurrenceId;
      const cloneRecurrence = await prisma.pinRecurrence.findUnique({
        where: { id: recurrenceId },
      });

      expect(cloneRecurrence).not.toBeNull();
      expect(cloneRecurrence!.daysToComplete).toBe(14);

      const children = await prisma.pin.findMany({
        where: { recurrenceId },
      });
      expect(children).toHaveLength(0);
    });
  });
});
