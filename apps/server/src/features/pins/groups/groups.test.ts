import { cleanupDatabase } from "@/utils/testing/helpers/cleanup";
import { SEED } from "@/utils/testing/helpers/seed-constants";
import { as } from "@/utils/testing/helpers/test-users";
import { unscopedPrisma as prisma } from "@pin/database";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

describe("Pin Groups", () => {
  afterAll(async () => {
    await cleanupDatabase();
  });

  describe("GET /api/v1/pins/groups - list ordering", () => {
    let groupA: string;
    let groupB: string;
    let groupC: string;

    beforeAll(async () => {
      const [gA, gB, gC] = await Promise.all([
        prisma.pinGroup.create({
          data: {
            title: "Group A - oldest activity",
            createdById: SEED.MANAGER_ID,
            tenantId: SEED.TENANT_ID,
          },
        }),
        prisma.pinGroup.create({
          data: {
            title: "Group B - newest activity",
            createdById: SEED.MANAGER_ID,
            tenantId: SEED.TENANT_ID,
          },
        }),
        prisma.pinGroup.create({
          data: {
            title: "Group C - no pins",
            createdById: SEED.MANAGER_ID,
            tenantId: SEED.TENANT_ID,
          },
        }),
      ]);

      groupA = gA.id;
      groupB = gB.id;
      groupC = gC.id;

      const now = new Date();

      await prisma.pin.create({
        data: {
          title: "Old pin in Group A",
          status: "TODO",
          groupId: groupA,
          departmentId: SEED.DEPT_OPERATIONS,
          reportedById: SEED.MANAGER_ID,
          tenantId: SEED.TENANT_ID,
          createdAt: new Date(now.getTime() - 60000),
        },
      });

      await prisma.pin.create({
        data: {
          title: "Newest pin in Group B",
          status: "TODO",
          groupId: groupB,
          departmentId: SEED.DEPT_OPERATIONS,
          reportedById: SEED.MANAGER_ID,
          tenantId: SEED.TENANT_ID,
          createdAt: new Date(now.getTime()),
        },
      });
    });

    it("should return groups ordered by latest pin activity", async () => {
      const res = await as("admin").get("/api/v1/pins/groups");

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBeGreaterThanOrEqual(3);

      const ids = res.body.data.map((g: { id: string }) => g.id);
      const indexB = ids.indexOf(groupB);
      const indexA = ids.indexOf(groupA);
      const indexC = ids.indexOf(groupC);

      expect(indexB).toBeLessThan(indexA);
      expect(indexA).toBeLessThan(indexC);
    });

    it("should place groups with no pins last", async () => {
      const res = await as("admin").get("/api/v1/pins/groups");

      expect(res.status).toBe(200);

      const ids = res.body.data.map((g: { id: string }) => g.id);
      const indexC = ids.indexOf(groupC);
      const indexB = ids.indexOf(groupB);

      expect(indexB).toBeLessThan(indexC);
    });

    it("should update ordering when a new pin is added to an older group", async () => {
      await prisma.pin.create({
        data: {
          title: "Brand new pin in Group A",
          status: "TODO",
          groupId: groupA,
          departmentId: SEED.DEPT_OPERATIONS,
          reportedById: SEED.MANAGER_ID,
          tenantId: SEED.TENANT_ID,
        },
      });

      const res = await as("admin").get("/api/v1/pins/groups");

      expect(res.status).toBe(200);

      const ids = res.body.data.map((g: { id: string }) => g.id);
      const indexA = ids.indexOf(groupA);
      const indexB = ids.indexOf(groupB);

      expect(indexA).toBeLessThan(indexB);
    });

    it("should update lastActivityAt when a pin is moved out of a group", async () => {
      const groupBefore = await prisma.pinGroup.findFirst({
        where: { id: groupC },
      });

      const pin = await prisma.pin.create({
        data: {
          title: "Pin moving into Group C",
          status: "TODO",
          groupId: groupC,
          departmentId: SEED.DEPT_OPERATIONS,
          reportedById: SEED.MANAGER_ID,
          tenantId: SEED.TENANT_ID,
        },
      });

      const groupAfterAdd = await prisma.pinGroup.findFirst({
        where: { id: groupC },
      });

      expect(groupAfterAdd!.lastActivityAt.getTime()).toBeGreaterThan(
        groupBefore!.lastActivityAt.getTime(),
      );

      await prisma.pin.update({
        where: { id: pin.id },
        data: { groupId: null },
      });

      const groupAfterRemove = await prisma.pinGroup.findFirst({
        where: { id: groupC },
      });

      expect(groupAfterRemove!.lastActivityAt.getTime()).toBeGreaterThan(
        groupAfterAdd!.lastActivityAt.getTime(),
      );
    });

    it("should update lastActivityAt when a recurring pin is created in a group", async () => {
      const recurrence = await prisma.pinRecurrence.create({
        data: {
          title: "Recurring task",
          frequency: "DAILY",
          timeOfDay: "09:00",
          startDateTime: new Date(),
          nextOccurrence: new Date(),
          department: { connect: { id: SEED.DEPT_OPERATIONS } },
          createdBy: { connect: { id: SEED.MANAGER_ID } },
          pinGroup: { connect: { id: groupC } },
          tenant: { connect: { id: SEED.TENANT_ID } },
        },
      });

      const groupBefore = await prisma.pinGroup.findFirst({
        where: { id: groupC },
      });

      await prisma.pin.create({
        data: {
          title: "Recurring child pin",
          status: "TODO",
          groupId: groupC,
          recurrenceId: recurrence.id,
          departmentId: SEED.DEPT_OPERATIONS,
          reportedById: SEED.MANAGER_ID,
          tenantId: SEED.TENANT_ID,
        },
      });

      const groupAfter = await prisma.pinGroup.findFirst({
        where: { id: groupC },
      });

      expect(groupAfter!.lastActivityAt.getTime()).toBeGreaterThan(
        groupBefore!.lastActivityAt.getTime(),
      );
    });
  });

  describe("GET /api/v1/pins/groups - pagination", () => {
    it("should respect limit and offset", async () => {
      const res = await as("admin").get("/api/v1/pins/groups?limit=2&offset=0");

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBeLessThanOrEqual(2);
      expect(res.body.meta.totalCount).toBeGreaterThanOrEqual(3);
    });

    it("should return correct page with offset", async () => {
      const page1 = await as("admin").get(
        "/api/v1/pins/groups?limit=2&offset=0",
      );
      const page2 = await as("admin").get(
        "/api/v1/pins/groups?limit=2&offset=2",
      );

      expect(page1.status).toBe(200);
      expect(page2.status).toBe(200);

      const page1Ids = page1.body.data.map((g: { id: string }) => g.id);
      const page2Ids = page2.body.data.map((g: { id: string }) => g.id);

      const overlap = page1Ids.filter((id: string) => page2Ids.includes(id));
      expect(overlap).toHaveLength(0);
    });
  });

  describe("GET /api/v1/pins/groups - search", () => {
    it("should filter groups by title search", async () => {
      const res = await as("admin").get(
        "/api/v1/pins/groups?search=oldest%20activity",
      );

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
      expect(
        res.body.data.every((g: { title: string }) =>
          g.title.toLowerCase().includes("oldest activity"),
        ),
      ).toBe(true);
    });
  });
});
