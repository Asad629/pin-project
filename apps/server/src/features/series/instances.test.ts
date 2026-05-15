import { cleanupDatabase } from "@/utils/testing/helpers/cleanup";
import { SEED } from "@/utils/testing/helpers/seed-constants";
import { as } from "@/utils/testing/helpers/test-users";
import { unscopedPrisma as prisma } from "@pin/database";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

describe("Series Instances", () => {
  afterAll(async () => {
    await cleanupDatabase();
  });

  let recurrenceId: string;
  let childPinId: string;

  beforeAll(async () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    const createRes = await as("admin")
      .post("/api/v1/pins")
      .send({
        title: "Instances Test - Daily",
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
    recurrenceId = createRes.body.data.recurrenceId;
    childPinId = createRes.body.data.id;
  });

  describe("getSeriesInstances (GET /api/v1/series/:id/instances)", () => {
    it("should return instances with counts when no filter", async () => {
      const res = await as("admin").get(
        `/api/v1/series/${recurrenceId}/instances`,
      );

      expect(res.status).toBe(200);
      const data = res.body.data;
      expect(data).toHaveProperty("recurrence");
      expect(data).toHaveProperty("occurrences");
      expect(data).toHaveProperty("counts");
      expect(typeof data.counts.active).toBe("number");
      expect(typeof data.counts.overdue).toBe("number");
      expect(typeof data.counts.completed).toBe("number");
      expect(typeof data.counts.cancelled).toBe("number");
      expect(typeof data.hasMore).toBe("boolean");
    });

    it("should return active instances with filter=active", async () => {
      const res = await as("admin").get(
        `/api/v1/series/${recurrenceId}/instances?filter=active`,
      );

      expect(res.status).toBe(200);
      const data = res.body.data;
      expect(Array.isArray(data.occurrences)).toBe(true);
      for (const occ of data.occurrences) {
        expect(["TODO", "IN_PROGRESS"]).toContain(occ.status);
      }
    });

    it("should return projected future occurrences with filter=scheduled", async () => {
      const res = await as("admin").get(
        `/api/v1/series/${recurrenceId}/instances?filter=scheduled`,
      );

      expect(res.status).toBe(200);
      const data = res.body.data;
      expect(data.occurrences).toHaveLength(0);
      expect(Array.isArray(data.projections)).toBe(true);
      if (data.projections.length > 0) {
        expect(data.projections[0]).toHaveProperty("date");
        expect(data.projections[0]).toHaveProperty("dueDate");
      }
    });

    it("should respect limit parameter", async () => {
      const res = await as("admin").get(
        `/api/v1/series/${recurrenceId}/instances?limit=1`,
      );

      expect(res.status).toBe(200);
      const data = res.body.data;
      expect(data.occurrences.length).toBeLessThanOrEqual(1);
    });

    it("should return completed instances with filter=completed", async () => {
      await prisma.pin.update({
        where: { id: childPinId },
        data: { status: "COMPLETE" },
      });

      const res = await as("admin").get(
        `/api/v1/series/${recurrenceId}/instances?filter=completed`,
      );

      expect(res.status).toBe(200);
      const data = res.body.data;
      for (const occ of data.occurrences) {
        expect(occ.status).toBe("COMPLETE");
      }
      expect(data.counts.completed).toBeGreaterThanOrEqual(1);

      await prisma.pin.update({
        where: { id: childPinId },
        data: { status: "TODO" },
      });
    });

    it("should return cancelled instances with filter=cancelled", async () => {
      await prisma.pin.update({
        where: { id: childPinId },
        data: { status: "CANCELLED" },
      });

      const res = await as("admin").get(
        `/api/v1/series/${recurrenceId}/instances?filter=cancelled`,
      );

      expect(res.status).toBe(200);
      const data = res.body.data;
      for (const occ of data.occurrences) {
        expect(occ.status).toBe("CANCELLED");
      }
      expect(data.counts.cancelled).toBeGreaterThanOrEqual(1);

      await prisma.pin.update({
        where: { id: childPinId },
        data: { status: "TODO" },
      });
    });

    it("should always include counts object regardless of filter", async () => {
      const filters = ["active", "completed", "cancelled", "scheduled"];
      for (const filter of filters) {
        const res = await as("admin").get(
          `/api/v1/series/${recurrenceId}/instances?filter=${filter}`,
        );

        expect(res.status).toBe(200);
        expect(res.body.data.counts).toBeDefined();
        expect(res.body.data.counts).toHaveProperty("active");
        expect(res.body.data.counts).toHaveProperty("overdue");
        expect(res.body.data.counts).toHaveProperty("completed");
        expect(res.body.data.counts).toHaveProperty("cancelled");
      }
    });

    it("should return 404 for nonexistent recurrence", async () => {
      const fakeId = SEED.FAKE_ID;
      const res = await as("admin").get(`/api/v1/series/${fakeId}/instances`);

      expect(res.status).toBe(404);
    });
  });
});
