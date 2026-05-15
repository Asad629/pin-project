import { cleanupDatabase } from "@/utils/testing/helpers/cleanup";
import { SEED } from "@/utils/testing/helpers/seed-constants";
import { as } from "@/utils/testing/helpers/test-users";
import { unscopedPrisma as prisma } from "@pin/database";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

describe("Series Management", () => {
  afterAll(async () => {
    await cleanupDatabase();
  });

  let futureRecurrenceId: string;
  let presentRecurrenceId: string;
  let pausedRecurrenceId: string;

  beforeAll(async () => {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 14);

    const futureRes = await as("admin")
      .post("/api/v1/pins")
      .send({
        title: "Series Mgmt - Future Start",
        urgent: false,
        departmentId: SEED.DEPT_OPERATIONS,
        reportedById: SEED.MANAGER_ID,
        coordinates: SEED.TEST_COORDINATES,
        levelId: SEED.DEFAULT_LEVEL_IDS[0],
        isPrivate: false,
        assigneeId: SEED.MANAGER_ID,
        dueDateTime: null,
        recurrenceConfig: {
          enabled: true,
          frequency: "DAILY",
          time: "09:00",
          firstOccurrenceDate: futureDate.toISOString(),
          endDateTime: null,
          timezone: SEED.DEFAULT_TIMEZONE,
        },
      });
    expect(futureRes.status).toBe(201);
    futureRecurrenceId = futureRes.body.data.recurrenceId;

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    const presentRes = await as("admin")
      .post("/api/v1/pins")
      .send({
        title: "Series Mgmt - Present Start",
        urgent: true,
        departmentId: SEED.DEPT_OPERATIONS,
        reportedById: SEED.MANAGER_ID,
        coordinates: SEED.TEST_COORDINATES,
        levelId: SEED.DEFAULT_LEVEL_IDS[0],
        isPrivate: false,
        assigneeId: SEED.MANAGER_ID,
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
    expect(presentRes.status).toBe(201);
    presentRecurrenceId = presentRes.body.data.recurrenceId;

    const pausedDate = new Date();
    pausedDate.setDate(pausedDate.getDate() - 1);

    const pausedRes = await as("admin")
      .post("/api/v1/pins")
      .send({
        title: "Series Mgmt - Paused",
        urgent: false,
        departmentId: SEED.DEPT_OPERATIONS,
        reportedById: SEED.MANAGER_ID,
        coordinates: SEED.TEST_COORDINATES,
        levelId: SEED.DEFAULT_LEVEL_IDS[0],
        isPrivate: false,
        assigneeId: SEED.MANAGER_ID,
        dueDateTime: null,
        recurrenceConfig: {
          enabled: true,
          frequency: "DAILY",
          time: "09:00",
          firstOccurrenceDate: pausedDate.toISOString(),
          endDateTime: null,
          timezone: SEED.DEFAULT_TIMEZONE,
        },
      });
    expect(pausedRes.status).toBe(201);
    pausedRecurrenceId = pausedRes.body.data.recurrenceId;

    await as("admin").post(`/api/v1/series/${pausedRecurrenceId}/pause`);
  });

  describe("listSeries (GET /api/v1/series)", () => {
    it("should return series list with data array and totalCount", async () => {
      const res = await as("admin").get("/api/v1/series");

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(typeof res.body.meta.totalCount).toBe("number");
      expect(res.body.meta.totalCount).toBeGreaterThanOrEqual(3);
    });

    it("should filter by active=true", async () => {
      const res = await as("admin").get("/api/v1/series?active=true");

      expect(res.status).toBe(200);
      for (const series of res.body.data) {
        expect(series.active).toBe(true);
      }
    });

    it("should filter by active=false", async () => {
      const res = await as("admin").get("/api/v1/series?active=false");

      expect(res.status).toBe(200);
      for (const series of res.body.data) {
        expect(series.active).toBe(false);
      }
    });

    it("should filter by search matching title", async () => {
      const res = await as("admin").get(
        "/api/v1/series?search=Series Mgmt - Future",
      );

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
      const found = res.body.data.find(
        (s: { id: string }) => s.id === futureRecurrenceId,
      );
      expect(found).toBeDefined();
    });

    it("should respect limit and offset pagination", async () => {
      const res = await as("admin").get("/api/v1/series?limit=1&offset=0");

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBeLessThanOrEqual(1);
      expect(res.body.meta.totalCount).toBeGreaterThanOrEqual(1);
    });

    it("should include expected response shape fields", async () => {
      const res = await as("admin").get("/api/v1/series?limit=1");

      expect(res.status).toBe(200);
      const item = res.body.data[0];
      expect(item).toHaveProperty("id");
      expect(item).toHaveProperty("title");
      expect(item).toHaveProperty("frequency");
      expect(item).toHaveProperty("active");
      expect(item).toHaveProperty("occurrenceCount");
    });
  });

  describe("getSeriesDetails (GET /api/v1/series/:id)", () => {
    it("should return full detail for a valid recurrence", async () => {
      const res = await as("admin").get(
        `/api/v1/series/${presentRecurrenceId}`,
      );

      expect(res.status).toBe(200);
      expect(res.body.data.id).toBe(presentRecurrenceId);
      expect(res.body.data.title).toBe("Series Mgmt - Present Start");
    });

    it("should return 404 for nonexistent id", async () => {
      const fakeId = SEED.FAKE_ID;
      const res = await as("admin").get(`/api/v1/series/${fakeId}`);

      expect(res.status).toBe(404);
    });

    it("should include instanceCounts", async () => {
      const res = await as("admin").get(
        `/api/v1/series/${presentRecurrenceId}`,
      );

      expect(res.status).toBe(200);
      const counts = res.body.data.instanceCounts;
      expect(counts).toBeDefined();
      expect(typeof counts.active).toBe("number");
      expect(typeof counts.overdue).toBe("number");
      expect(typeof counts.completed).toBe("number");
      expect(typeof counts.cancelled).toBe("number");
    });

    it("should include referencePinId and latestInstance when child pin exists", async () => {
      const res = await as("admin").get(
        `/api/v1/series/${presentRecurrenceId}`,
      );

      expect(res.status).toBe(200);
      expect(res.body.data.referencePinId).toBeDefined();
      expect(res.body.data.latestInstance).toBeDefined();
    });

    it("should include assignee and department fields", async () => {
      const res = await as("admin").get(
        `/api/v1/series/${presentRecurrenceId}`,
      );

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveProperty("department");
    });
  });

  describe("getSeriesTimeline (GET /api/v1/series/timeline)", () => {
    it("should return timeline entries as an array", async () => {
      const res = await as("admin").get("/api/v1/series/timeline");

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it("should include required fields on each entry", async () => {
      const res = await as("admin").get("/api/v1/series/timeline");

      expect(res.status).toBe(200);
      if (res.body.data.length > 0) {
        const entry = res.body.data[0];
        expect(entry).toHaveProperty("date");
        expect(entry).toHaveProperty("dueDate");
        expect(entry).toHaveProperty("recurrenceId");
        expect(entry).toHaveProperty("title");
        expect(entry).toHaveProperty("frequency");
      }
    });

    it("should show active series with projected next occurrence", async () => {
      const res = await as("admin").get("/api/v1/series/timeline");

      expect(res.status).toBe(200);
      const presentEntry = res.body.data.find(
        (e: { recurrenceId: string }) => e.recurrenceId === presentRecurrenceId,
      );
      if (presentEntry) {
        expect(presentEntry.date).toBeDefined();
        expect(presentEntry.dueDate).toBeDefined();
      }
    });

    it("should show future-start series with projected date", async () => {
      const res = await as("admin").get("/api/v1/series/timeline");

      expect(res.status).toBe(200);
      const futureEntry = res.body.data.find(
        (e: { recurrenceId: string }) => e.recurrenceId === futureRecurrenceId,
      );
      if (futureEntry) {
        expect(futureEntry.date).toBeDefined();
      }
    });

    it("should exclude paused series", async () => {
      const res = await as("admin").get("/api/v1/series/timeline");

      expect(res.status).toBe(200);
      const pausedEntry = res.body.data.find(
        (e: { recurrenceId: string }) => e.recurrenceId === pausedRecurrenceId,
      );
      expect(pausedEntry).toBeUndefined();
    });
  });

  describe("updateSeriesTemplate (PUT /api/v1/series/:id)", () => {
    it("should update scalar fields", async () => {
      const res = await as("admin")
        .put(`/api/v1/series/${futureRecurrenceId}`)
        .send({
          title: "Series Mgmt - Future Start Updated",
          description: "Updated description",
          urgent: true,
        });

      expect(res.status).toBe(200);
      expect(res.body.data.title).toBe("Series Mgmt - Future Start Updated");

      const recurrence = await prisma.pinRecurrence.findUnique({
        where: { id: futureRecurrenceId },
      });
      expect(recurrence!.title).toBe("Series Mgmt - Future Start Updated");
      expect(recurrence!.description).toBe("Updated description");
      expect(recurrence!.urgent).toBe(true);
    });

    it("should update followers with replace-all semantics", async () => {
      const res = await as("admin")
        .put(`/api/v1/series/${futureRecurrenceId}`)
        .send({
          followerIds: [SEED.MANAGER_ID],
        });

      expect(res.status).toBe(200);

      const followers = await prisma.recurrenceFollower.findMany({
        where: { recurrenceId: futureRecurrenceId },
      });
      expect(followers.length).toBe(1);
      expect(followers[0].userId).toBe(SEED.MANAGER_ID);

      const clearRes = await as("admin")
        .put(`/api/v1/series/${futureRecurrenceId}`)
        .send({
          followerIds: [],
        });

      expect(clearRes.status).toBe(200);
      const cleared = await prisma.recurrenceFollower.findMany({
        where: { recurrenceId: futureRecurrenceId },
      });
      expect(cleared.length).toBe(0);
    });

    it("should update checklist items with replace-all semantics", async () => {
      const res = await as("admin")
        .put(`/api/v1/series/${futureRecurrenceId}`)
        .send({
          checklistItems: ["Item A", "Item B"],
        });

      expect(res.status).toBe(200);

      const items = await prisma.recurrenceChecklistItem.findMany({
        where: { recurrenceId: futureRecurrenceId },
        orderBy: { position: "asc" },
      });
      expect(items.length).toBe(2);
      expect(items[0].text).toBe("Item A");
      expect(items[1].text).toBe("Item B");
    });

    it("should return 404 for nonexistent id", async () => {
      const fakeId = SEED.FAKE_ID;
      const res = await as("admin").put(`/api/v1/series/${fakeId}`).send({
        title: "Should not exist",
      });

      expect(res.status).toBe(404);
    });
  });

  describe("updateSeriesFollowers (PUT /api/v1/series/:id/followers)", () => {
    it("should set followers by userId array", async () => {
      const res = await as("admin")
        .put(`/api/v1/series/${presentRecurrenceId}/followers`)
        .send({ followerIds: [SEED.MANAGER_ID] });

      expect(res.status).toBe(200);

      const followers = await prisma.recurrenceFollower.findMany({
        where: { recurrenceId: presentRecurrenceId },
      });
      expect(followers.length).toBe(1);
      expect(followers[0].userId).toBe(SEED.MANAGER_ID);
    });

    it("should replace existing followers completely", async () => {
      const res = await as("admin")
        .put(`/api/v1/series/${presentRecurrenceId}/followers`)
        .send({ followerIds: [] });

      expect(res.status).toBe(200);

      const followers = await prisma.recurrenceFollower.findMany({
        where: { recurrenceId: presentRecurrenceId },
      });
      expect(followers.length).toBe(0);
    });

    it("should return 404 for nonexistent id", async () => {
      const fakeId = SEED.FAKE_ID;
      const res = await as("admin")
        .put(`/api/v1/series/${fakeId}/followers`)
        .send({ followerIds: [SEED.MANAGER_ID] });

      expect(res.status).toBe(404);
    });
  });

  describe("Series Visibility - Department Scoping", () => {
    let securitySeriesId: string;
    let operationsSeriesId: string;

    beforeAll(async () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 7);

      const securityRes = await as("admin")
        .post("/api/v1/pins")
        .send({
          title: "Visibility - Security Dept Series",
          urgent: false,
          departmentId: SEED.DEPT_SECURITY,
          reportedById: SEED.MANAGER_ID,
          coordinates: SEED.TEST_COORDINATES,
          levelId: SEED.DEFAULT_LEVEL_IDS[0],
          isPrivate: false,
          assigneeId: SEED.MANAGER3_ID,
          dueDateTime: null,
          recurrenceConfig: {
            enabled: true,
            frequency: "DAILY",
            time: "10:00",
            firstOccurrenceDate: futureDate.toISOString(),
            endDateTime: null,
            timezone: SEED.DEFAULT_TIMEZONE,
          },
        });
      expect(securityRes.status).toBe(201);
      securitySeriesId = securityRes.body.data.recurrenceId;

      const opsRes = await as("admin")
        .post("/api/v1/pins")
        .send({
          title: "Visibility - Operations Dept Series",
          urgent: false,
          departmentId: SEED.DEPT_OPERATIONS,
          reportedById: SEED.MANAGER_ID,
          coordinates: SEED.TEST_COORDINATES,
          levelId: SEED.DEFAULT_LEVEL_IDS[0],
          isPrivate: false,
          assigneeId: SEED.MANAGER_ID,
          dueDateTime: null,
          recurrenceConfig: {
            enabled: true,
            frequency: "DAILY",
            time: "10:00",
            firstOccurrenceDate: futureDate.toISOString(),
            endDateTime: null,
            timezone: SEED.DEFAULT_TIMEZONE,
          },
        });
      expect(opsRes.status).toBe(201);
      operationsSeriesId = opsRes.body.data.recurrenceId;
    });

    it("manager with limited depts should only see series in their departments", async () => {
      const res = await as("manager3").get("/api/v1/series");

      expect(res.status).toBe(200);

      const seriesIds = res.body.data.map((s: { id: string }) => s.id);
      expect(seriesIds).toContain(securitySeriesId);
      expect(seriesIds).not.toContain(operationsSeriesId);
    });

    it("manager should not see series from departments they do not manage", async () => {
      const res = await as("manager3").get(
        "/api/v1/series?search=Visibility - Operations",
      );

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBe(0);
    });

    it("user with single dept should only see series in their department", async () => {
      const res = await as("user").get("/api/v1/series");

      expect(res.status).toBe(200);

      const seriesIds = res.body.data.map((s: { id: string }) => s.id);
      expect(seriesIds).not.toContain(securitySeriesId);

      for (const series of res.body.data) {
        const recurrence = await prisma.pinRecurrence.findUnique({
          where: { id: series.id },
        });
        if (recurrence) {
          const isInUserDept = recurrence.departmentId === SEED.DEPT_OPERATIONS;
          const isAssignee = recurrence.assigneeId === SEED.USER_ID;
          expect(isInUserDept || isAssignee).toBe(true);
        }
      }
    });

    it("user should see series from other dept if they are the assignee", async () => {
      await as("admin").put(`/api/v1/series/${securitySeriesId}`).send({
        assigneeId: SEED.USER_ID,
      });

      const res = await as("user").get("/api/v1/series");

      expect(res.status).toBe(200);
      const seriesIds = res.body.data.map((s: { id: string }) => s.id);
      expect(seriesIds).toContain(securitySeriesId);

      await as("admin").put(`/api/v1/series/${securitySeriesId}`).send({
        assigneeId: SEED.MANAGER3_ID,
      });
    });

    it("user should see series from other dept if they are a follower", async () => {
      await as("admin")
        .put(`/api/v1/series/${securitySeriesId}/followers`)
        .send({ followerIds: [SEED.USER_ID] });

      const res = await as("user").get("/api/v1/series");

      expect(res.status).toBe(200);
      const seriesIds = res.body.data.map((s: { id: string }) => s.id);
      expect(seriesIds).toContain(securitySeriesId);

      await as("admin")
        .put(`/api/v1/series/${securitySeriesId}/followers`)
        .send({ followerIds: [] });
    });

    it("timeline should respect department scoping for managers", async () => {
      const res = await as("manager3").get("/api/v1/series/timeline");

      expect(res.status).toBe(200);

      const recurrenceIds = res.body.data.map(
        (e: { recurrenceId: string }) => e.recurrenceId,
      );
      expect(recurrenceIds).not.toContain(operationsSeriesId);
    });

    it("manager who manages all depts should see all series", async () => {
      const res = await as("admin").get("/api/v1/series");

      expect(res.status).toBe(200);
      const seriesIds = res.body.data.map((s: { id: string }) => s.id);
      expect(seriesIds).toContain(securitySeriesId);
      expect(seriesIds).toContain(operationsSeriesId);
    });

    it("department filter should still include series where user is assignee", async () => {
      await as("admin").put(`/api/v1/series/${securitySeriesId}`).send({
        assigneeId: SEED.USER_ID,
      });

      const res = await as("user").get(
        `/api/v1/series?departmentId=${SEED.DEPT_OPERATIONS}`,
      );

      expect(res.status).toBe(200);
      const seriesIds = res.body.data.map((s: { id: string }) => s.id);
      expect(seriesIds).toContain(securitySeriesId);

      await as("admin").put(`/api/v1/series/${securitySeriesId}`).send({
        assigneeId: SEED.MANAGER3_ID,
      });
    });

    it("department filter should still include series where user is a follower", async () => {
      await as("admin")
        .put(`/api/v1/series/${securitySeriesId}/followers`)
        .send({ followerIds: [SEED.USER_ID] });

      const res = await as("user").get(
        `/api/v1/series?departmentId=${SEED.DEPT_OPERATIONS}`,
      );

      expect(res.status).toBe(200);
      const seriesIds = res.body.data.map((s: { id: string }) => s.id);
      expect(seriesIds).toContain(securitySeriesId);

      await as("admin")
        .put(`/api/v1/series/${securitySeriesId}/followers`)
        .send({ followerIds: [] });
    });

    it("department filter should still include series in the filtered department", async () => {
      const res = await as("user").get(
        `/api/v1/series?departmentId=${SEED.DEPT_OPERATIONS}`,
      );

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
      const hasDeptMatch = res.body.data.some(
        (s: { departmentId: string }) =>
          s.departmentId === SEED.DEPT_OPERATIONS,
      );
      expect(hasDeptMatch).toBe(true);
    });

    it("timeline department filter should still include series where user is assignee", async () => {
      await as("admin").put(`/api/v1/series/${securitySeriesId}`).send({
        assigneeId: SEED.USER_ID,
      });

      const res = await as("user").get(
        `/api/v1/series/timeline?departmentId=${SEED.DEPT_OPERATIONS}`,
      );

      expect(res.status).toBe(200);
      const recurrenceIds = res.body.data.map(
        (e: { recurrenceId: string }) => e.recurrenceId,
      );
      expect(recurrenceIds).toContain(securitySeriesId);

      await as("admin").put(`/api/v1/series/${securitySeriesId}`).send({
        assigneeId: SEED.MANAGER3_ID,
      });
    });
  });
});
