import { cleanupDatabase } from "@/utils/testing/helpers/cleanup";
import { SEED } from "@/utils/testing/helpers/seed-constants";
import { as } from "@/utils/testing/helpers/test-users";
import { unscopedPrisma as prisma } from "@pin/database";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

describe("Series Operations", () => {
  afterAll(async () => {
    await cleanupDatabase();
  });

  let recurrenceId: string;

  beforeAll(async () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    const createRes = await as("admin")
      .post("/api/v1/pins")
      .send({
        title: "Operations Test - Daily",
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
  });

  describe("pauseSeries (POST /api/v1/series/:id/pause)", () => {
    let pauseTestRecurrenceId: string;

    beforeAll(async () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);

      const res = await as("admin")
        .post("/api/v1/pins")
        .send({
          title: "Pause Test Series",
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
      expect(res.status).toBe(201);
      pauseTestRecurrenceId = res.body.data.recurrenceId;
    });

    it("should set pausedAt and pausedById on the recurrence", async () => {
      const res = await as("admin").post(
        `/api/v1/series/${pauseTestRecurrenceId}/pause`,
      );

      expect(res.status).toBe(200);

      const recurrence = await prisma.pinRecurrence.findUnique({
        where: { id: pauseTestRecurrenceId },
      });
      expect(recurrence!.pausedAt).not.toBeNull();
      expect(recurrence!.pausedById).toBeDefined();
    });

    it("should return 400 if already paused", async () => {
      const res = await as("admin").post(
        `/api/v1/series/${pauseTestRecurrenceId}/pause`,
      );

      expect(res.status).toBe(400);
    });

    it("should return 404 for nonexistent series", async () => {
      const fakeId = SEED.FAKE_ID;
      const res = await as("admin").post(`/api/v1/series/${fakeId}/pause`);

      expect(res.status).toBe(404);
    });
  });

  describe("resumeSeries (POST /api/v1/series/:id/resume)", () => {
    let resumeTestRecurrenceId: string;

    beforeAll(async () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);

      const res = await as("admin")
        .post("/api/v1/pins")
        .send({
          title: "Resume Test Series",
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
      expect(res.status).toBe(201);
      resumeTestRecurrenceId = res.body.data.recurrenceId;

      await as("admin").post(`/api/v1/series/${resumeTestRecurrenceId}/pause`);
    });

    it("should clear pausedAt and recalculate nextOccurrence", async () => {
      const res = await as("admin").post(
        `/api/v1/series/${resumeTestRecurrenceId}/resume`,
      );

      expect(res.status).toBe(200);

      const recurrence = await prisma.pinRecurrence.findUnique({
        where: { id: resumeTestRecurrenceId },
      });
      expect(recurrence!.pausedAt).toBeNull();
      expect(recurrence!.nextOccurrence).not.toBeNull();
    });

    it("should return 400 if series is not paused", async () => {
      const res = await as("admin").post(
        `/api/v1/series/${resumeTestRecurrenceId}/resume`,
      );

      expect(res.status).toBe(400);
    });
  });

  describe("endSeries (POST /api/v1/series/:id/end)", () => {
    let endImmediateId: string;
    let endSpecificId: string;
    let endOccurrencesId: string;

    beforeAll(async () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);

      const createSeries = async (title: string) => {
        const res = await as("admin")
          .post("/api/v1/pins")
          .send({
            title,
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
        expect(res.status).toBe(201);
        return res.body.data.recurrenceId;
      };

      endImmediateId = await createSeries("End Immediate Test");
      endSpecificId = await createSeries("End Specific Date Test");
      endOccurrencesId = await createSeries("End Occurrences Test");
    });

    it("should end immediately by setting endDateTime to now and deactivating", async () => {
      const res = await as("admin")
        .post(`/api/v1/series/${endImmediateId}/end`)
        .send({ endType: "immediately" });

      expect(res.status).toBe(200);

      const recurrence = await prisma.pinRecurrence.findUnique({
        where: { id: endImmediateId },
      });
      expect(recurrence!.endDateTime).not.toBeNull();
      expect(recurrence!.active).toBe(false);
    });

    it("should deactivate when ending immediately even if nextOccurrence is far in the past", async () => {
      const longAgo = new Date();
      longAgo.setMonth(longAgo.getMonth() - 4);

      const staleRes = await as("admin")
        .post("/api/v1/pins")
        .send({
          title: "Stale NextOccurrence End Test",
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
            firstOccurrenceDate: longAgo.toISOString(),
            endDateTime: null,
            timezone: SEED.DEFAULT_TIMEZONE,
          },
        });
      expect(staleRes.status).toBe(201);
      const staleId = staleRes.body.data.recurrenceId;

      const res = await as("admin")
        .post(`/api/v1/series/${staleId}/end`)
        .send({ endType: "immediately" });

      expect(res.status).toBe(200);

      const recurrence = await prisma.pinRecurrence.findUnique({
        where: { id: staleId },
      });
      expect(recurrence!.endDateTime).not.toBeNull();
      expect(recurrence!.active).toBe(false);
    });

    it("should deactivate when ending with a past specific_date", async () => {
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - 7);

      const pastRes = await as("admin")
        .post("/api/v1/pins")
        .send({
          title: "Past End Date Test",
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
            firstOccurrenceDate: pastDate.toISOString(),
            endDateTime: null,
            timezone: SEED.DEFAULT_TIMEZONE,
          },
        });
      expect(pastRes.status).toBe(201);
      const pastId = pastRes.body.data.recurrenceId;

      const res = await as("admin").post(`/api/v1/series/${pastId}/end`).send({
        endType: "specific_date",
        endDate: pastDate.toISOString(),
      });

      expect(res.status).toBe(200);

      const recurrence = await prisma.pinRecurrence.findUnique({
        where: { id: pastId },
      });
      expect(recurrence!.endDateTime).not.toBeNull();
      expect(recurrence!.active).toBe(false);
    });

    it("should end at specific date", async () => {
      const futureEnd = new Date();
      futureEnd.setDate(futureEnd.getDate() + 30);

      const res = await as("admin")
        .post(`/api/v1/series/${endSpecificId}/end`)
        .send({
          endType: "specific_date",
          endDate: futureEnd.toISOString(),
        });

      expect(res.status).toBe(200);

      const recurrence = await prisma.pinRecurrence.findUnique({
        where: { id: endSpecificId },
      });
      expect(recurrence!.endDateTime).not.toBeNull();
      expect(recurrence!.active).toBe(true);
    });

    it("should end after occurrence count", async () => {
      const res = await as("admin")
        .post(`/api/v1/series/${endOccurrencesId}/end`)
        .send({
          endType: "occurrences",
          occurrencesCount: 5,
        });

      expect(res.status).toBe(200);

      const recurrence = await prisma.pinRecurrence.findUnique({
        where: { id: endOccurrencesId },
      });
      expect(recurrence!.endDateTime).not.toBeNull();
    });

    it("should return 400 if endDate missing for specific_date type", async () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const extraRes = await as("admin")
        .post("/api/v1/pins")
        .send({
          title: "End Validation Test",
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
      const extraId = extraRes.body.data.recurrenceId;

      const res = await as("admin")
        .post(`/api/v1/series/${extraId}/end`)
        .send({ endType: "specific_date" });

      expect(res.status).toBe(400);
    });

    it("should return 400 if occurrencesCount missing for occurrences type", async () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const extraRes = await as("admin")
        .post("/api/v1/pins")
        .send({
          title: "End Occ Validation Test",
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
      const extraId = extraRes.body.data.recurrenceId;

      const res = await as("admin")
        .post(`/api/v1/series/${extraId}/end`)
        .send({ endType: "occurrences" });

      expect(res.status).toBe(400);
    });
  });

  describe("updateSchedule (POST /api/v1/series/:id/update-schedule)", () => {
    it("should update timeOfDay and recalculate nextOccurrence", async () => {
      const effectiveDate = new Date().toISOString();
      const res = await as("admin")
        .post(`/api/v1/series/${recurrenceId}/update-schedule`)
        .send({
          timeOfDay: "14:30",
          effectiveDate,
        });

      expect(res.status).toBe(200);

      const after = await prisma.pinRecurrence.findUnique({
        where: { id: recurrenceId },
      });
      expect(after!.timeOfDay).toBe("14:30");
    });
  });

  describe("setRecurrenceGroup (PUT /api/v1/series/:id/group)", () => {
    let groupTestRecurrenceId: string;
    let testGroupId: string;

    beforeAll(async () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);

      const res = await as("admin")
        .post("/api/v1/pins")
        .send({
          title: "Group Test Series",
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
      expect(res.status).toBe(201);
      groupTestRecurrenceId = res.body.data.recurrenceId;

      const group = await prisma.pinGroup.create({
        data: {
          title: "Test Group for Operations",
          createdById: SEED.MANAGER_ID,
          tenantId: SEED.TENANT_ID,
        },
      });
      testGroupId = group.id;
    });

    it("should set pinGroupId on recurrence and child pins", async () => {
      const res = await as("admin")
        .put(`/api/v1/series/${groupTestRecurrenceId}/group`)
        .send({ groupId: testGroupId });

      expect(res.status).toBe(204);

      const recurrence = await prisma.pinRecurrence.findUnique({
        where: { id: groupTestRecurrenceId },
      });
      expect(recurrence!.pinGroupId).toBe(testGroupId);

      const children = await prisma.pin.findMany({
        where: { recurrenceId: groupTestRecurrenceId },
      });
      for (const child of children) {
        expect(child.groupId).toBe(testGroupId);
      }
    });

    it("should remove group when groupId is null", async () => {
      const res = await as("admin")
        .put(`/api/v1/series/${groupTestRecurrenceId}/group`)
        .send({ groupId: null });

      expect(res.status).toBe(204);

      const recurrence = await prisma.pinRecurrence.findUnique({
        where: { id: groupTestRecurrenceId },
      });
      expect(recurrence!.pinGroupId).toBeNull();
    });

    it("should return 404 for nonexistent recurrence", async () => {
      const fakeId = SEED.FAKE_ID;
      const res = await as("admin")
        .put(`/api/v1/series/${fakeId}/group`)
        .send({ groupId: testGroupId });

      expect(res.status).toBe(404);
    });

    it("should return 404 for nonexistent group", async () => {
      const fakeGroupId = SEED.FAKE_ID;
      const res = await as("admin")
        .put(`/api/v1/series/${groupTestRecurrenceId}/group`)
        .send({ groupId: fakeGroupId });

      expect(res.status).toBe(404);
    });
  });

  describe("cancelInstance (POST /api/v1/pins/:id/cancel-instance)", () => {
    let cancelTestPinId: string;

    beforeAll(async () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);

      const res = await as("admin")
        .post("/api/v1/pins")
        .send({
          title: "Cancel Instance Test",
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
      expect(res.status).toBe(201);
      cancelTestPinId = res.body.data.id;
    });

    it("should cancel the pin instance with a reason", async () => {
      const res = await as("admin")
        .post(`/api/v1/pins/${cancelTestPinId}/cancel-instance`)
        .send({ reason: "Not needed today" });

      expect(res.status).toBe(204);

      const pin = await prisma.pin.findUnique({
        where: { id: cancelTestPinId },
      });
      expect(pin!.status).toBe("CANCELLED");
    });

    it("should return 404 for nonexistent pin", async () => {
      const fakeId = SEED.FAKE_ID;
      const res = await as("admin")
        .post(`/api/v1/pins/${fakeId}/cancel-instance`)
        .send({ reason: "test" });

      expect(res.status).toBe(404);
    });

    it("should return 400 for non-recurring pin", async () => {
      const nonRecurringRes = await as("admin").post("/api/v1/pins").send({
        title: "Non Recurring Pin",
        urgent: false,
        departmentId: SEED.DEPT_OPERATIONS,
        reportedById: SEED.MANAGER_ID,
        coordinates: SEED.TEST_COORDINATES,
        levelId: SEED.DEFAULT_LEVEL_IDS[0],
        isPrivate: false,
        assigneeId: null,
        dueDateTime: null,
      });

      expect(nonRecurringRes.status).toBe(201);
      const nonRecurringPinId = nonRecurringRes.body.data.id;

      const res = await as("admin")
        .post(`/api/v1/pins/${nonRecurringPinId}/cancel-instance`)
        .send({ reason: "test" });

      expect(res.status).toBe(400);
    });
  });

  describe("deleteSeries (POST /api/v1/series/:id/delete)", () => {
    const createAndEndSeries = async (title: string) => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);

      const res = await as("admin")
        .post("/api/v1/pins")
        .send({
          title,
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
      expect(res.status).toBe(201);
      const recId = res.body.data.recurrenceId;

      await as("admin")
        .post(`/api/v1/series/${recId}/end`)
        .send({ endType: "immediately" });

      return { recurrenceId: recId, pinId: res.body.data.id };
    };

    it("should soft-delete an ended series and keep open instances", async () => {
      const { recurrenceId: id, pinId } = await createAndEndSeries(
        "Delete Keep Instances",
      );

      const res = await as("admin")
        .post(`/api/v1/series/${id}/delete`)
        .send({ cancelOpenInstances: false });

      expect(res.status).toBe(204);

      const recurrence = await prisma.pinRecurrence.findUnique({
        where: { id },
      });
      expect(recurrence!.deletedAt).not.toBeNull();

      const pin = await prisma.pin.findUnique({ where: { id: pinId } });
      expect(pin!.status).not.toBe("CANCELLED");
      expect(pin!.recurrenceId).toBeNull();
    });

    it("should soft-delete an ended series and cancel active instances", async () => {
      const { recurrenceId: id, pinId } = await createAndEndSeries(
        "Delete Cancel Instances",
      );

      const res = await as("admin")
        .post(`/api/v1/series/${id}/delete`)
        .send({ cancelOpenInstances: true });

      expect(res.status).toBe(204);

      const recurrence = await prisma.pinRecurrence.findUnique({
        where: { id },
      });
      expect(recurrence!.deletedAt).not.toBeNull();

      const pin = await prisma.pin.findUnique({ where: { id: pinId } });
      expect(pin!.status).toBe("CANCELLED");
      expect(pin!.recurrenceId).toBeNull();
    });

    it("should return 400 when trying to delete a series that has not ended", async () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);

      const res = await as("admin")
        .post("/api/v1/pins")
        .send({
          title: "Delete Active Series",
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
      const activeId = res.body.data.recurrenceId;

      const deleteRes = await as("admin")
        .post(`/api/v1/series/${activeId}/delete`)
        .send({ cancelOpenInstances: false });

      expect(deleteRes.status).toBe(400);
    });

    it("should return 404 for nonexistent series", async () => {
      const res = await as("admin")
        .post(`/api/v1/series/${SEED.FAKE_ID}/delete`)
        .send({ cancelOpenInstances: false });

      expect(res.status).toBe(404);
    });

    it("should return 403 for non-admin user", async () => {
      const { recurrenceId: id } = await createAndEndSeries(
        "Delete Non-Admin Test",
      );

      const res = await as("user")
        .post(`/api/v1/series/${id}/delete`)
        .send({ cancelOpenInstances: false });

      expect(res.status).toBe(403);
    });

    it("should not appear in series list after deletion", async () => {
      const { recurrenceId: id } =
        await createAndEndSeries("Delete List Check");

      await as("admin")
        .post(`/api/v1/series/${id}/delete`)
        .send({ cancelOpenInstances: false });

      const detailRes = await as("admin").get(`/api/v1/series/${id}`);
      expect(detailRes.status).toBe(404);
    });
  });

  describe("Edge Cases — Tier 1: Runaway Pin Prevention", () => {
    const createSeriesWithDate = async (
      title: string,
      firstOccurrenceDate: Date,
    ) => {
      const res = await as("admin")
        .post("/api/v1/pins")
        .send({
          title,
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
            firstOccurrenceDate: firstOccurrenceDate.toISOString(),
            endDateTime: null,
            timezone: SEED.DEFAULT_TIMEZONE,
          },
        });
      expect(res.status).toBe(201);
      return res.body.data.recurrenceId as string;
    };

    it("should recalculate nextOccurrence to the future after resuming a long-paused series", async () => {
      const longAgo = new Date();
      longAgo.setMonth(longAgo.getMonth() - 3);
      const id = await createSeriesWithDate("Resume Long Pause", longAgo);

      await as("admin").post(`/api/v1/series/${id}/pause`);

      const beforeResume = await prisma.pinRecurrence.findUnique({
        where: { id },
      });
      expect(beforeResume!.pausedAt).not.toBeNull();

      const res = await as("admin").post(`/api/v1/series/${id}/resume`);
      expect(res.status).toBe(200);

      const after = await prisma.pinRecurrence.findUnique({ where: { id } });
      expect(after!.pausedAt).toBeNull();
      expect(after!.nextOccurrence.getTime()).toBeGreaterThan(
        Date.now() - 60_000,
      );
    });

    it("should deactivate when ending with occurrences on a stale nextOccurrence", async () => {
      const longAgo = new Date();
      longAgo.setMonth(longAgo.getMonth() - 4);
      const id = await createSeriesWithDate("Stale Occurrences End", longAgo);

      const res = await as("admin").post(`/api/v1/series/${id}/end`).send({
        endType: "occurrences",
        occurrencesCount: 3,
      });
      expect(res.status).toBe(200);

      const after = await prisma.pinRecurrence.findUnique({ where: { id } });
      expect(after!.endDateTime).not.toBeNull();
      expect(after!.active).toBe(false);
    });

    it("should not allow ending an already-ended series", async () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const id = await createSeriesWithDate("Double End Test", yesterday);

      await as("admin").post(`/api/v1/series/${id}/end`).send({
        endType: "immediately",
      });

      const second = await as("admin")
        .post(`/api/v1/series/${id}/end`)
        .send({ endType: "immediately" });
      expect(second.status).toBe(400);
    });

    it("should deactivate when ending immediately a paused series", async () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const id = await createSeriesWithDate("Pause Then End", yesterday);

      await as("admin").post(`/api/v1/series/${id}/pause`);
      const paused = await prisma.pinRecurrence.findUnique({ where: { id } });
      expect(paused!.pausedAt).not.toBeNull();
      expect(paused!.active).toBe(true);

      const res = await as("admin").post(`/api/v1/series/${id}/end`).send({
        endType: "immediately",
      });
      expect(res.status).toBe(200);

      const after = await prisma.pinRecurrence.findUnique({ where: { id } });
      expect(after!.active).toBe(false);
      expect(after!.endDateTime).not.toBeNull();
    });

    it("cron query should not pick up series with endDateTime in the past", async () => {
      const longAgo = new Date();
      longAgo.setMonth(longAgo.getMonth() - 2);
      const id = await createSeriesWithDate("Cron Guard Test", longAgo);

      await prisma.pinRecurrence.update({
        where: { id },
        data: {
          endDateTime: new Date(Date.now() - 86_400_000),
          active: true,
        },
      });

      const shouldBePickedUp = await prisma.pinRecurrence.findFirst({
        where: {
          id,
          active: true,
          pausedAt: null,
          deletedAt: null,
          nextOccurrence: { lte: new Date() },
          OR: [{ endDateTime: null }, { endDateTime: { gt: new Date() } }],
        },
      });

      expect(shouldBePickedUp).toBeNull();
    });
  });

  describe("Edge Cases — Tier 2: Logic Errors", () => {
    const createSeriesHelper = async (title: string, firstOccDate?: Date) => {
      const date = firstOccDate || new Date(Date.now() - 86_400_000);
      const res = await as("admin")
        .post("/api/v1/pins")
        .send({
          title,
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
            firstOccurrenceDate: date.toISOString(),
            endDateTime: null,
            timezone: SEED.DEFAULT_TIMEZONE,
          },
        });
      expect(res.status).toBe(201);
      return res.body.data.recurrenceId as string;
    };

    it("should reject resume when endDateTime has passed during pause", async () => {
      const id = await createSeriesHelper("Resume Past End");

      const nearFuture = new Date();
      nearFuture.setSeconds(nearFuture.getSeconds() + 2);
      await as("admin").post(`/api/v1/series/${id}/end`).send({
        endType: "specific_date",
        endDate: nearFuture.toISOString(),
      });

      await as("admin").post(`/api/v1/series/${id}/pause`);

      await new Promise((r) => setTimeout(r, 3000));

      const res = await as("admin").post(`/api/v1/series/${id}/resume`);
      expect(res.status).toBe(400);
    });

    it("should not allow setRecurrenceGroup on a deleted recurrence", async () => {
      const id = await createSeriesHelper("Deleted Group Test");

      await prisma.pinRecurrence.update({
        where: { id },
        data: { deletedAt: new Date() },
      });

      const res = await as("admin").put(`/api/v1/series/${id}/group`).send({
        groupId: null,
      });
      expect(res.status).toBe(404);
    });

    it("should reject updateSchedule on an ended series", async () => {
      const id = await createSeriesHelper("Update Ended Schedule");

      await as("admin").post(`/api/v1/series/${id}/end`).send({
        endType: "immediately",
      });

      const res = await as("admin")
        .post(`/api/v1/series/${id}/update-schedule`)
        .send({
          timeOfDay: "15:00",
          effectiveDate: new Date().toISOString(),
        });
      expect(res.status).toBe(400);
    });

    it("should correctly end with occurrences=1", async () => {
      const id = await createSeriesHelper("End One Occurrence");

      const before = await prisma.pinRecurrence.findUnique({ where: { id } });

      const res = await as("admin").post(`/api/v1/series/${id}/end`).send({
        endType: "occurrences",
        occurrencesCount: 1,
      });
      expect(res.status).toBe(200);

      const after = await prisma.pinRecurrence.findUnique({ where: { id } });
      expect(after!.endDateTime).not.toBeNull();
      expect(after!.endDateTime!.getTime()).toBeLessThanOrEqual(
        before!.nextOccurrence.getTime() + 86_400_000,
      );
    });
  });

  describe("Edge Cases — Tier 3: Integration Lifecycle", () => {
    it("should handle full lifecycle: create → pause → resume → end", async () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);

      const createRes = await as("admin")
        .post("/api/v1/pins")
        .send({
          title: "Full Lifecycle Test",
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
      const id = createRes.body.data.recurrenceId;

      const created = await prisma.pinRecurrence.findUnique({ where: { id } });
      expect(created!.active).toBe(true);
      expect(created!.pausedAt).toBeNull();
      expect(created!.endDateTime).toBeNull();

      const pauseRes = await as("admin").post(`/api/v1/series/${id}/pause`);
      expect(pauseRes.status).toBe(200);
      const paused = await prisma.pinRecurrence.findUnique({ where: { id } });
      expect(paused!.active).toBe(true);
      expect(paused!.pausedAt).not.toBeNull();

      const resumeRes = await as("admin").post(`/api/v1/series/${id}/resume`);
      expect(resumeRes.status).toBe(200);
      const resumed = await prisma.pinRecurrence.findUnique({ where: { id } });
      expect(resumed!.active).toBe(true);
      expect(resumed!.pausedAt).toBeNull();
      expect(resumed!.nextOccurrence.getTime()).toBeGreaterThan(
        Date.now() - 60_000,
      );

      const endRes = await as("admin")
        .post(`/api/v1/series/${id}/end`)
        .send({ endType: "immediately" });
      expect(endRes.status).toBe(200);
      const ended = await prisma.pinRecurrence.findUnique({ where: { id } });
      expect(ended!.active).toBe(false);
      expect(ended!.endDateTime).not.toBeNull();

      const pauseAfterEnd = await as("admin").post(
        `/api/v1/series/${id}/pause`,
      );
      expect(pauseAfterEnd.status).toBe(400);

      const resumeAfterEnd = await as("admin").post(
        `/api/v1/series/${id}/resume`,
      );
      expect(resumeAfterEnd.status).toBe(400);

      const endAfterEnd = await as("admin")
        .post(`/api/v1/series/${id}/end`)
        .send({ endType: "immediately" });
      expect(endAfterEnd.status).toBe(400);
    });

    it("should allow cloning from a paused series", async () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);

      const createRes = await as("admin")
        .post("/api/v1/pins")
        .send({
          title: "Clone Paused Source",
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
      const sourceId = createRes.body.data.recurrenceId;

      await as("admin").post(`/api/v1/series/${sourceId}/pause`);

      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);

      const cloneRes = await as("admin")
        .post(`/api/v1/series/${sourceId}/clone`)
        .send({
          title: "Cloned From Paused",
          recurrence: {
            frequency: "DAILY",
            time: "09:00",
            firstOccurrenceDate: tomorrow.toISOString(),
            timezone: SEED.DEFAULT_TIMEZONE,
          },
        });
      expect(cloneRes.status).toBe(201);

      const clonedId = cloneRes.body.data?.recurrenceId;
      if (clonedId) {
        const cloned = await prisma.pinRecurrence.findUnique({
          where: { id: clonedId },
        });
        expect(cloned!.active).toBe(true);
        expect(cloned!.pausedAt).toBeNull();
      }

      const source = await prisma.pinRecurrence.findUnique({
        where: { id: sourceId },
      });
      expect(source!.pausedAt).not.toBeNull();
    });

    it("should allow cloning from an ended series", async () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);

      const createRes = await as("admin")
        .post("/api/v1/pins")
        .send({
          title: "Clone Ended Source",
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
      const sourceId = createRes.body.data.recurrenceId;

      await as("admin").post(`/api/v1/series/${sourceId}/end`).send({
        endType: "immediately",
      });

      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);

      const cloneRes = await as("admin")
        .post(`/api/v1/series/${sourceId}/clone`)
        .send({
          title: "Cloned From Ended",
          recurrence: {
            frequency: "DAILY",
            time: "09:00",
            firstOccurrenceDate: tomorrow.toISOString(),
            timezone: SEED.DEFAULT_TIMEZONE,
          },
        });
      expect(cloneRes.status).toBe(201);

      const source = await prisma.pinRecurrence.findUnique({
        where: { id: sourceId },
      });
      expect(source!.active).toBe(false);
    });
  });
});
