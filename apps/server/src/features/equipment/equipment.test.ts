import {
  cleanupDatabase,
  cleanupTestEquipment,
} from "@/utils/testing/helpers/cleanup";
import { SEED } from "@/utils/testing/helpers/seed-constants";
import { as } from "@/utils/testing/helpers/test-users";
import { unscopedPrisma as prisma } from "@pin/database";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

describe("Equipment", () => {
  let testEquipmentId: string;
  let testEquipmentToDeleteId: string;

  beforeAll(async () => {
    const testEquipment = await prisma.equipment.create({
      data: {
        name: "Found leak",
        equipmentType: {
          connect: { id: SEED.EQUIPMENT_TYPE_ID },
        },
        condition: "GOOD",
        createdBy: { connect: { id: SEED.MANAGER_ID } },
        tenant: { connect: { id: SEED.TENANT_ID } },
      },
    });
    testEquipmentId = testEquipment.id;

    const equipToDelete = await prisma.equipment.create({
      data: {
        name: "Found leak",
        equipmentType: {
          connect: { id: SEED.EQUIPMENT_TYPE_ID },
        },
        condition: "GOOD",
        createdBy: { connect: { id: SEED.MANAGER_ID } },
        tenant: { connect: { id: SEED.TENANT_ID } },
      },
    });
    testEquipmentToDeleteId = equipToDelete.id;
  });

  afterAll(async () => {
    await cleanupDatabase();
    await cleanupTestEquipment();
  });

  it("GET / Should return a list of equipment", async () => {
    const response = await as("admin").get("/api/v1/equipment");

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("data");
    expect(Array.isArray(response.body.data)).toBe(true);
  });

  it("SEARCH / should return equipment matching the search query", async () => {
    const response = await as("admin").get("/api/v1/equipment/search?q=test");

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("data");
    expect(Array.isArray(response.body.data)).toBe(true);
  });

  it("POST / should create a new equipment", async () => {
    const typeId = SEED.EQUIPMENT_TYPE_ID;
    const newEquipment = {
      name: "Test Equipment",
      equipmentTypeId: typeId,
      condition: "GOOD",
    };

    const response = await as("admin")
      .post("/api/v1/equipment")
      .send(newEquipment);
    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty("data");
    expect(response.body.data.name).toBe(newEquipment.name);

    testEquipmentId = response.body.data.id; // Save for cleanup
  });

  it("PUT / should update an existing equipment", async () => {
    const updateData = { name: "Updated Equipment Name" };

    const response = await as("admin")
      .put(`/api/v1/equipment/${testEquipmentId}`)
      .send(updateData);
    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("data");
    expect(response.body.data.name).toBe(updateData.name);
  });

  it("DELETE / should delete an equipment", async () => {
    const recurrence = await prisma.pinRecurrence.create({
      data: {
        title: "Equipment delete recurrence",
        frequency: "DAILY",
        timeOfDay: "09:00",
        startDateTime: new Date(),
        nextOccurrence: new Date(),
        equipment: { connect: { id: testEquipmentToDeleteId } },
        createdBy: { connect: { id: SEED.MANAGER_ID } },
        tenant: { connect: { id: SEED.TENANT_ID } },
      },
    });

    const response = await as("admin").delete(
      `/api/v1/equipment/${testEquipmentToDeleteId}`,
    );

    expect(response.status).toBe(204);

    const verifyResponse = await as("admin").get(
      `/api/v1/equipment/${testEquipmentToDeleteId}`,
    );
    expect(verifyResponse.status).toBe(404);
    expect(verifyResponse.text).toContain("Equipment not found");

    const deleted = await prisma.equipment.findUnique({
      where: { id: testEquipmentToDeleteId },
    });
    expect(deleted?.deletedAt).not.toBeNull();

    const recurrenceAfterDelete = await prisma.pinRecurrence.findUnique({
      where: { id: recurrence.id },
    });
    expect(recurrenceAfterDelete?.equipmentId).toBeNull();
  });

  it("NEARBY / should return nearby equipment based on coordinates", async () => {
    const response = await as("admin").get(
      "/api/v1/equipment/nearby?lat=40.7128&lon=-74.0060",
    );

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("data");
    expect(Array.isArray(response.body.data)).toBe(true);
  });

  it("MAP / should return equipment map", async () => {
    const response = await as("admin").get(
      `/api/v1/equipment/map?levelId=${SEED.DEFAULT_LEVEL_IDS[0]}`,
    );
    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("data");
    expect(Array.isArray(response.body.data)).toBe(true);
  });

  it("MAP / should return error if level is not provided", async () => {
    const response = await as("admin").get("/api/v1/equipment/map");
    expect(response.status).toBe(400);
    expect(response.text).toContain("levelId is required for map view");
  });

  it("LIST / should return list of equipments", async () => {
    const response = await as("admin").get("/api/v1/equipment/list");
    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("data");
    expect(Array.isArray(response.body.data)).toBe(true);
  });

  it("PINS / should return list of pins", async () => {
    const response = await as("admin").get(
      `/api/v1/equipment/${testEquipmentId}/pins`,
    );
    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("data");
    expect(Array.isArray(response.body.data)).toBe(true);
  });

  it("PINS / should return error if equipment none existent", async () => {
    const response = await as("admin").get(
      "/api/v1/equipment/23232321312/pins",
    );
    expect(response.status).toBe(404);
    expect(response.text).toContain("Equipment not found");
  });
});
