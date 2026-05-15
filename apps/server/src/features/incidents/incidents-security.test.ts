import { cleanupDatabase } from "@/utils/testing/helpers/cleanup";
import { SEED } from "@/utils/testing/helpers/seed-constants";
import { as } from "@/utils/testing/helpers/test-users";
import { unscopedPrisma as prisma } from "@pin/database";
import { afterAll, describe, expect, it } from "vitest";

describe("Incident security", () => {
  afterAll(async () => {
    await cleanupDatabase();
  });

  it("should accept current-tenant MappedIn level IDs", async () => {
    const res = await as("admin")
      .post("/api/v1/incidents")
      .send({
        title: `Valid Level Incident ${Date.now()}`,
        description: "Uses a tenant 1 MappedIn floor id",
        incidentType: "SAFETY",
        incidentSubcategory: "Slip",
        levelId: SEED.DEFAULT_LEVEL_IDS[0],
      });

    expect(res.status).toBe(201);
    expect(res.body.data.levelId).toBe(SEED.DEFAULT_LEVEL_IDS[0]);
  });

  it("should link tenant equipment", async () => {
    const equipment = await prisma.equipment.create({
      data: {
        name: `Incident Link Equipment ${Date.now()}`,
        equipmentTypeId: SEED.EQUIPMENT_TYPE_ID,
        condition: "GOOD",
        createdById: SEED.MANAGER_ID,
        tenantId: SEED.TENANT_ID,
      },
    });

    const incident = await prisma.incident.create({
      data: {
        title: `Equipment Incident ${Date.now()}`,
        description: "Links existing tenant equipment",
        incidentType: "SAFETY",
        incidentSubcategory: "Slip",
        caseId: `INC-TEST-${Date.now()}`,
        reportedById: SEED.MANAGER_ID,
        tenantId: SEED.TENANT_ID,
      },
    });

    const res = await as("admin").put(`/api/v1/incidents/${incident.id}`).send({
      equipmentId: equipment.id,
    });

    expect(res.status).toBe(200);
    expect(res.body.data.equipmentId).toBe(equipment.id);
  });

  it("should reject cross-tenant MappedIn level IDs", async () => {
    const mappedinId = `t2_level_${Date.now()}`;
    const t2Level = await prisma.tenantLevel.create({
      data: {
        tenantId: SEED.TENANT2_ID,
        mappedinId,
        name: "Tenant 2 Level",
        sortOrder: 0,
      },
    });

    try {
      const res = await as("admin")
        .post("/api/v1/incidents")
        .send({
          title: `Cross Tenant Level Incident ${Date.now()}`,
          description: "Attempts to use a tenant 2 MappedIn floor id",
          incidentType: "SAFETY",
          incidentSubcategory: "Slip",
          levelId: mappedinId,
        });

      expect(res.status).toBe(400);
      expect(res.text).toContain("levels are invalid for this tenant");
    } finally {
      await prisma.tenantLevel.deleteMany({ where: { id: t2Level.id } });
    }
  });
});
