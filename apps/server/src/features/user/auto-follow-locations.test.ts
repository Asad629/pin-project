import {
  cleanupDatabase,
  cleanupTestLocations,
} from "@/utils/testing/helpers/cleanup";
import { SEED } from "@/utils/testing/helpers/seed-constants";
import { as } from "@/utils/testing/helpers/test-users";
import { unscopedPrisma as prisma } from "@pin/database";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

describe("Auto-Follow Locations", () => {
  let locationA: { id: string; mappedinLocationId: string };
  let locationB: { id: string; mappedinLocationId: string };
  let locationC: { id: string; mappedinLocationId: string };

  beforeAll(async () => {
    const stamp = Date.now();
    [locationA, locationB, locationC] = await Promise.all([
      prisma.locations.create({
        data: {
          name: "Auto-Follow Test Location A",
          mappedinLocationId: `el_af_a_${stamp}`,
          levelIds: [...SEED.DEFAULT_LEVEL_IDS],
          tenantId: SEED.TENANT_ID,
        },
      }),
      prisma.locations.create({
        data: {
          name: "Auto-Follow Test Location B",
          mappedinLocationId: `el_af_b_${stamp}`,
          levelIds: [...SEED.DEFAULT_LEVEL_IDS],
          tenantId: SEED.TENANT_ID,
        },
      }),
      prisma.locations.create({
        data: {
          name: "Auto-Follow Test Location C",
          mappedinLocationId: `el_af_c_${stamp}`,
          levelIds: [...SEED.DEFAULT_LEVEL_IDS],
          tenantId: SEED.TENANT_ID,
        },
      }),
    ]);
  });

  afterAll(async () => {
    await cleanupDatabase();
    await cleanupTestLocations();
  });

  beforeEach(async () => {
    await prisma.userAutoFollowLocation.deleteMany({
      where: {
        locationId: { in: [locationA.id, locationB.id, locationC.id] },
      },
    });
  });

  describe("GET /users/:id/auto-follow-locations", () => {
    it("returns the user’s auto-follow locations for admin", async () => {
      await prisma.userAutoFollowLocation.createMany({
        data: [
          {
            userId: SEED.USER_ID,
            locationId: locationA.id,
            tenantId: SEED.TENANT_ID,
          },
          {
            userId: SEED.USER_ID,
            locationId: locationB.id,
            tenantId: SEED.TENANT_ID,
          },
        ],
      });

      const res = await as("admin").get(
        `/api/v1/users/${SEED.USER_ID}/auto-follow-locations`,
      );

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(2);
      const ids = res.body.data.map((l: { id: string }) => l.id).sort();
      expect(ids).toEqual([locationA.id, locationB.id].sort());
    });

    it("returns an empty array when user has no auto-follow locations", async () => {
      const res = await as("admin").get(
        `/api/v1/users/${SEED.USER_ID}/auto-follow-locations`,
      );

      expect(res.status).toBe(200);
      expect(res.body.data).toEqual([]);
    });

    it("returns 404 for unknown user", async () => {
      const res = await as("admin").get(
        `/api/v1/users/${SEED.FAKE_ID}/auto-follow-locations`,
      );

      expect(res.status).toBe(404);
    });

    it("allows a non-admin user to view their own auto-follow locations", async () => {
      await prisma.userAutoFollowLocation.create({
        data: {
          userId: SEED.USER_ID,
          locationId: locationA.id,
          tenantId: SEED.TENANT_ID,
        },
      });

      const res = await as("user").get(
        `/api/v1/users/${SEED.USER_ID}/auto-follow-locations`,
      );

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].id).toBe(locationA.id);
    });

    it("forbids a non-admin user from viewing another user’s auto-follow locations", async () => {
      const res = await as("user").get(
        `/api/v1/users/${SEED.USER2_ID}/auto-follow-locations`,
      );

      expect(res.status).toBe(403);
    });
  });

  describe("PUT /users/:id/auto-follow-locations", () => {
    it("replaces the user’s auto-follow locations", async () => {
      await prisma.userAutoFollowLocation.create({
        data: {
          userId: SEED.USER_ID,
          locationId: locationA.id,
          tenantId: SEED.TENANT_ID,
        },
      });

      const res = await as("admin")
        .put(`/api/v1/users/${SEED.USER_ID}/auto-follow-locations`)
        .send({ locationIds: [locationB.id, locationC.id] });

      expect(res.status).toBe(200);
      const ids = res.body.data.map((l: { id: string }) => l.id).sort();
      expect(ids).toEqual([locationB.id, locationC.id].sort());

      const inDb = await prisma.userAutoFollowLocation.findMany({
        where: { userId: SEED.USER_ID },
        select: { locationId: true },
      });
      expect(inDb.map((r) => r.locationId).sort()).toEqual(
        [locationB.id, locationC.id].sort(),
      );
    });

    it("clears all auto-follow locations when given an empty array", async () => {
      await prisma.userAutoFollowLocation.createMany({
        data: [
          {
            userId: SEED.USER_ID,
            locationId: locationA.id,
            tenantId: SEED.TENANT_ID,
          },
          {
            userId: SEED.USER_ID,
            locationId: locationB.id,
            tenantId: SEED.TENANT_ID,
          },
        ],
      });

      const res = await as("admin")
        .put(`/api/v1/users/${SEED.USER_ID}/auto-follow-locations`)
        .send({ locationIds: [] });

      expect(res.status).toBe(200);
      expect(res.body.data).toEqual([]);
    });

    it("rejects unknown location IDs", async () => {
      const res = await as("admin")
        .put(`/api/v1/users/${SEED.USER_ID}/auto-follow-locations`)
        .send({ locationIds: [SEED.FAKE_ID] });

      expect(res.status).toBe(400);
    });

    it("forbids non-admin from updating", async () => {
      const res = await as("user")
        .put(`/api/v1/users/${SEED.USER_ID}/auto-follow-locations`)
        .send({ locationIds: [locationA.id] });

      expect(res.status).toBe(403);
    });
  });

  describe("GET /locations/:locationId/auto-follow-users", () => {
    it("returns users auto-following the location for admin", async () => {
      await prisma.userAutoFollowLocation.createMany({
        data: [
          {
            userId: SEED.USER_ID,
            locationId: locationA.id,
            tenantId: SEED.TENANT_ID,
          },
          {
            userId: SEED.USER2_ID,
            locationId: locationA.id,
            tenantId: SEED.TENANT_ID,
          },
        ],
      });

      const res = await as("admin").get(
        `/api/v1/locations/${locationA.id}/auto-follow-users`,
      );

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(2);
      const ids = res.body.data.map((u: { id: string }) => u.id).sort();
      expect(ids).toEqual([SEED.USER_ID, SEED.USER2_ID].sort());
    });

    it("forbids non-admin from viewing", async () => {
      const res = await as("user").get(
        `/api/v1/locations/${locationA.id}/auto-follow-users`,
      );

      expect(res.status).toBe(403);
    });
  });

  describe("PUT /locations/:locationId/auto-follow-users", () => {
    it("replaces the location’s auto-follow users", async () => {
      await prisma.userAutoFollowLocation.create({
        data: {
          userId: SEED.USER_ID,
          locationId: locationA.id,
          tenantId: SEED.TENANT_ID,
        },
      });

      const res = await as("admin")
        .put(`/api/v1/locations/${locationA.id}/auto-follow-users`)
        .send({ userIds: [SEED.USER2_ID] });

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].id).toBe(SEED.USER2_ID);

      const inDb = await prisma.userAutoFollowLocation.findMany({
        where: { locationId: locationA.id },
      });
      expect(inDb).toHaveLength(1);
      expect(inDb[0].userId).toBe(SEED.USER2_ID);
    });

    it("forbids non-admin from updating", async () => {
      const res = await as("user")
        .put(`/api/v1/locations/${locationA.id}/auto-follow-users`)
        .send({ userIds: [SEED.USER_ID] });

      expect(res.status).toBe(403);
    });
  });

  describe("POST /users/auto-follow-locations/bulk", () => {
    it("creates the cross-product of user×location assignments", async () => {
      const res = await as("admin")
        .post("/api/v1/users/auto-follow-locations/bulk")
        .send({
          userIds: [SEED.USER_ID, SEED.USER2_ID],
          locationIds: [locationA.id, locationB.id],
        });

      expect(res.status).toBe(200);
      expect(res.body.data.created).toBe(4);

      const rows = await prisma.userAutoFollowLocation.findMany({
        where: {
          locationId: { in: [locationA.id, locationB.id] },
        },
      });
      expect(rows).toHaveLength(4);
    });

    it("skips duplicates without erroring", async () => {
      await prisma.userAutoFollowLocation.create({
        data: {
          userId: SEED.USER_ID,
          locationId: locationA.id,
          tenantId: SEED.TENANT_ID,
        },
      });

      const res = await as("admin")
        .post("/api/v1/users/auto-follow-locations/bulk")
        .send({
          userIds: [SEED.USER_ID],
          locationIds: [locationA.id, locationB.id],
        });

      expect(res.status).toBe(200);
      expect(res.body.data.created).toBe(1);
    });

    it("forbids non-admin from bulk-assigning", async () => {
      const res = await as("user")
        .post("/api/v1/users/auto-follow-locations/bulk")
        .send({
          userIds: [SEED.USER_ID],
          locationIds: [locationA.id],
        });

      expect(res.status).toBe(403);
    });
  });

  describe("Pin creation auto-follow integration", () => {
    it("auto-adds users with this location in their auto-follow list as followers", async () => {
      await prisma.userAutoFollowLocation.createMany({
        data: [
          {
            userId: SEED.USER_ID,
            locationId: locationA.id,
            tenantId: SEED.TENANT_ID,
          },
          {
            userId: SEED.USER2_ID,
            locationId: locationA.id,
            tenantId: SEED.TENANT_ID,
          },
        ],
      });

      const res = await as("admin")
        .post("/api/v1/pins")
        .send({
          title: "Auto-follow integration pin",
          urgent: false,
          departmentId: SEED.DEPT_OPERATIONS,
          reportedById: SEED.MANAGER_ID,
          mappedinLocationId: locationA.mappedinLocationId,
          isPrivate: false,
          coordinates: SEED.TEST_COORDINATES,
          levelId: SEED.DEFAULT_LEVEL_IDS[0],
          assigneeId: null,
          dueDateTime: null,
          recurrenceConfig: {
            isRecurring: false,
            enabled: false,
            time: "12:00",
          },
        });

      expect(res.status).toBe(201);
      const pinId = res.body.data.id;

      const pin = await prisma.pin.findUniqueOrThrow({
        where: { id: pinId },
        include: { followers: { select: { id: true } } },
      });
      const followerIds = pin.followers.map((f) => f.id);
      expect(followerIds).toContain(SEED.USER_ID);
      expect(followerIds).toContain(SEED.USER2_ID);
      expect(followerIds).toContain(SEED.MANAGER_ID);
    });

    it("does NOT auto-add users who don’t have this location in their list", async () => {
      await prisma.userAutoFollowLocation.create({
        data: {
          userId: SEED.USER_ID,
          locationId: locationB.id,
          tenantId: SEED.TENANT_ID,
        },
      });

      const res = await as("admin")
        .post("/api/v1/pins")
        .send({
          title: "Pin at non-followed location",
          urgent: false,
          departmentId: SEED.DEPT_OPERATIONS,
          reportedById: SEED.MANAGER_ID,
          mappedinLocationId: locationA.mappedinLocationId,
          isPrivate: false,
          coordinates: SEED.TEST_COORDINATES,
          levelId: SEED.DEFAULT_LEVEL_IDS[0],
          assigneeId: null,
          dueDateTime: null,
          recurrenceConfig: {
            isRecurring: false,
            enabled: false,
            time: "12:00",
          },
        });

      expect(res.status).toBe(201);
      const pinId = res.body.data.id;

      const pin = await prisma.pin.findUniqueOrThrow({
        where: { id: pinId },
        include: { followers: { select: { id: true } } },
      });
      const followerIds = pin.followers.map((f) => f.id);
      expect(followerIds).not.toContain(SEED.USER_ID);
    });
  });

  describe("Role notifyDepartmentPins flag", () => {
    let managerRoleId: string;
    let originalNotifyDepartmentPins: boolean;

    beforeAll(async () => {
      const managerRole = await prisma.role.findFirstOrThrow({
        where: {
          tenantId: SEED.TENANT_ID,
          name: "Manager",
          isLocked: false,
        },
      });
      managerRoleId = managerRole.id;
      originalNotifyDepartmentPins = managerRole.notifyDepartmentPins;
    });

    afterAll(async () => {
      await prisma.role.update({
        where: { id: managerRoleId },
        data: { notifyDepartmentPins: originalNotifyDepartmentPins },
      });
    });

    it("exposes notifyDepartmentPins on the role response", async () => {
      const res = await as("admin").get(`/api/v1/roles/${managerRoleId}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveProperty("notifyDepartmentPins");
    });

    it("updates notifyDepartmentPins via PUT", async () => {
      const target = !originalNotifyDepartmentPins;

      const res = await as("admin")
        .put(`/api/v1/roles/${managerRoleId}`)
        .send({ notifyDepartmentPins: target });

      expect(res.status).toBe(200);
      expect(res.body.data.notifyDepartmentPins).toBe(target);

      const inDb = await prisma.role.findUniqueOrThrow({
        where: { id: managerRoleId },
      });
      expect(inDb.notifyDepartmentPins).toBe(target);
    });
  });
});
