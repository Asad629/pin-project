import {
  cleanupDatabase,
  cleanupTestLocations,
} from "@/utils/testing/helpers/cleanup";
import { SEED } from "@/utils/testing/helpers/seed-constants";
import { as } from "@/utils/testing/helpers/test-users";
import { getRandomName } from "@/utils/testing/helpers/utils";
import { unscopedPrisma as prisma } from "@pin/database";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { syncTenantLocations } from "./sync/locationSyncService";
vi.mock("./sync/locationSyncService", () => ({
  syncTenantLocations: vi.fn().mockResolvedValue({
    tenantId: "test",
    tenantName: "test",
    created: 1,
    updated: 0,
    softDeleted: 0,
    restored: 0,
    skipped: 0,
    errors: 0,
    processingTimeMs: 0,
  }),
}));

describe("Locations Feature", () => {
  let testLocationId: string;
  let testContactId: string;
  const mappedinId = `el_test_${Date.now()}`;

  afterAll(async () => {
    await cleanupDatabase();
    await cleanupTestLocations();
  });

  beforeAll(async () => {
    const location = await prisma.locations.create({
      data: {
        name: SEED.LOCATION_NAME,
        mappedinLocationId: `${SEED.LOCATION_MAPPEDIN_PREFIX}_${Date.now()}`,
        levelIds: [...SEED.DEFAULT_LEVEL_IDS],
        building: SEED.LOCATION_BUILDING,
        tenantId: SEED.TENANT_ID,
      },
    });
    testLocationId = location.id;
  });

  it("POST / - Should create a new location", async () => {
    const locName = getRandomName("location");
    const res = await as("admin")
      .post("/api/v1/locations")
      .send({
        name: locName,
        mappedinLocationId: mappedinId,
        levelIds: [...SEED.DEFAULT_LEVEL_IDS],
        building: "North Wing",
      });
    expect(res.status).toBe(201);
    expect(res.body.data.name).toBe(locName);
    expect(res.body.data.emergencyContacts).toEqual([]);
  });

  it("POST / - Should return error if location already exists", async () => {
    const res = await as("admin")
      .post("/api/v1/locations")
      .send({
        name: SEED.LOCATION_NAME,
        mappedinLocationId: "different_id",
        levelIds: [...SEED.DEFAULT_LEVEL_IDS],
      });

    expect(res.status).toBe(400);
    expect(res.text).toContain("Location already exists");
  });

  it("GET /filters - Should return building and level filters", async () => {
    const res = await as("admin").get("/api/v1/locations/filters");

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty("buildings");
    expect(res.body.data).toHaveProperty("levels");
    expect(Array.isArray(res.body.data.buildings)).toBe(true);
  });

  it("GET / - Should return a list of locations", async () => {
    const res = await as("admin").get("/api/v1/locations?limit=10");

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("data");
    expect(res.body.meta).toHaveProperty("totalCount");
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it("GET /search - Should search locations by query", async () => {
    const res = await as("admin").get(
      `/api/v1/locations/search?q=${SEED.LOCATION_NAME.substring(0, 5)}`,
    );

    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThan(0);
    expect(
      res.body.data.some((l: { id: string }) => l.id === testLocationId),
    ).toBe(true);
  });

  it("GET /:locationId - Should return location by ID", async () => {
    const res = await as("admin").get(`/api/v1/locations/${testLocationId}`);

    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe(testLocationId);
  });

  it("GET /:locationId - Should return location by Mappedin ID (branch el_)", async () => {
    const res = await as("admin").get(`/api/v1/locations/${mappedinId}`);

    expect(res.status).toBe(200);
    expect(res.body.data.mappedinLocationId).toBe(mappedinId);
  });

  it("GET /:locationId - Should return error if location non existent", async () => {
    const res = await as("admin").get("/api/v1/locations/non-existent-uuid");

    expect(res.status).toBe(404);
    expect(res.text).toContain("Location not found");
  });

  it("POST /:locationId/emergency-contacts - Should add an emergency contact", async () => {
    const res = await as("admin")
      .post(`/api/v1/locations/${testLocationId}/emergency-contacts`)
      .send({
        name: "Admin Test",
        phone: "555-1234",
        email: "admin@test.com",
        title: "Manager",
      });

    expect(res.status).toBe(201);
    expect(res.body.data.name).toBe("Admin Test");
    expect(res.body.data.phone).toBe("555-1234");
    testContactId = res.body.data.id;
  });

  it("PUT /:locationId/emergency-contacts/:contactId - Should update an emergency contact", async () => {
    const res = await as("admin")
      .put(
        `/api/v1/locations/${testLocationId}/emergency-contacts/${testContactId}`,
      )
      .send({ name: "Updated Name" });

    expect(res.status).toBe(200);
    expect(res.body.data.name).toBe("Updated Name");
  });

  it("GET /:locationId - Should return emergency contacts in location details", async () => {
    const res = await as("admin").get(`/api/v1/locations/${testLocationId}`);

    expect(res.status).toBe(200);
    expect(res.body.data.emergencyContacts).toHaveLength(1);
    expect(res.body.data.emergencyContacts[0].name).toBe("Updated Name");
  });

  it("DELETE /:locationId/emergency-contacts/:contactId - Should delete an emergency contact", async () => {
    const res = await as("admin").delete(
      `/api/v1/locations/${testLocationId}/emergency-contacts/${testContactId}`,
    );

    expect(res.status).toBe(204);

    const deleted = await prisma.locationEmergencyContact.findUnique({
      where: { id: testContactId },
    });
    expect(deleted?.deletedAt).not.toBeNull();

    const locationRes = await as("admin").get(
      `/api/v1/locations/${testLocationId}`,
    );
    expect(locationRes.status).toBe(200);
    expect(locationRes.body.data.emergencyContacts).toEqual([]);
  });

  it("GET /:locationId/pins - Should return pins for location", async () => {
    const res = await as("admin").get(
      `/api/v1/locations/${testLocationId}/pins`,
    );

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it("GET /:locationId/equipment - Should return equipment for location", async () => {
    const res = await as("admin").get(
      `/api/v1/locations/${testLocationId}/equipment`,
    );

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it("POST /sync - Should call sync service", async () => {
    const res = await as("admin").post("/api/v1/locations/sync");

    expect(res.status).toBe(200);
    expect(res.body.data.message).toContain("success");
    expect(syncTenantLocations).toHaveBeenCalled();
  });
});
