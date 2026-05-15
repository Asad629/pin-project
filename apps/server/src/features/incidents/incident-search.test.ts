import { SEED } from "@/utils/testing/helpers/seed-constants";
import { as } from "@/utils/testing/helpers/test-users";
import { unscopedPrisma as prisma } from "@pin/database";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

describe("Incident Search", () => {
  let incidentId: string;

  beforeAll(async () => {
    const incident = await prisma.incident.create({
      data: {
        title: "Warehouse Fire Alpha",
        description: "Smoke detected in loading dock",
        incidentType: "SAFETY",
        caseId: `TEST-SEARCH-${Date.now()}`,
        reportedBy: { connect: { id: SEED.MANAGER_ID } },
        tenant: { connect: { id: SEED.TENANT_ID } },
        followers: { connect: [{ id: SEED.MANAGER_ID }] },
      },
    });
    incidentId = incident.id;

    await prisma.incidentReport.create({
      data: {
        incident: { connect: { id: incidentId } },
        reportNumber: 1,
        createdBy: { connect: { id: SEED.USER3_ID } },
        tenant: { connect: { id: SEED.TENANT_ID } },
        incidentDetails: "Flames observed near conveyor belt section B",
        officerName: "Officer Ramirez",
        officerBadgeNumber: "B-4421",
        persons: {
          create: [
            {
              role: "INJURED_PARTY",
              name: "Valentina Petrova",
              phone: "555-0101",
              tenant: { connect: { id: SEED.TENANT_ID } },
            },
            {
              role: "SUSPECT",
              name: "Dmitri Volkov",
              phone: "555-0202",
              tenant: { connect: { id: SEED.TENANT_ID } },
            },
            {
              role: "WITNESS",
              name: "Kenji Tanaka",
              phone: "555-0303",
              tenant: { connect: { id: SEED.TENANT_ID } },
            },
          ],
        },
      },
    });
  });

  afterAll(async () => {
    await prisma.incidentReportPerson.deleteMany({
      where: { incidentReport: { incidentId } },
    });
    await prisma.incidentReport.deleteMany({
      where: { incidentId },
    });
    await prisma.incidentLog.deleteMany({
      where: { incidentId },
    });
    await prisma.incident.deleteMany({
      where: { id: incidentId },
    });
  });

  it("should search by incident title", async () => {
    const res = await as("admin").get(
      "/api/v1/incidents/search?q=Warehouse Fire Alpha",
    );

    expect(res.status).toBe(200);
    expect(res.body.data.some((i: any) => i.id === incidentId)).toBe(true);
  });

  it("should search by incident description", async () => {
    const res = await as("admin").get(
      "/api/v1/incidents/search?q=loading dock",
    );

    expect(res.status).toBe(200);
    expect(res.body.data.some((i: any) => i.id === incidentId)).toBe(true);
  });

  it("should search by report creator name", async () => {
    const creator = await prisma.user.findUnique({
      where: { id: SEED.USER3_ID },
    });

    const res = await as("admin").get(
      `/api/v1/incidents/search?q=${creator!.firstName}`,
    );

    expect(res.status).toBe(200);
    expect(res.body.data.some((i: any) => i.id === incidentId)).toBe(true);
  });

  it("should search by injured party name", async () => {
    const res = await as("admin").get("/api/v1/incidents/search?q=Valentina");

    expect(res.status).toBe(200);
    expect(res.body.data.some((i: any) => i.id === incidentId)).toBe(true);
  });

  it("should search by suspect name", async () => {
    const res = await as("admin").get("/api/v1/incidents/search?q=Volkov");

    expect(res.status).toBe(200);
    expect(res.body.data.some((i: any) => i.id === incidentId)).toBe(true);
  });

  it("should search by witness name", async () => {
    const res = await as("admin").get("/api/v1/incidents/search?q=Tanaka");

    expect(res.status).toBe(200);
    expect(res.body.data.some((i: any) => i.id === incidentId)).toBe(true);
  });

  it("should search by report incident details text", async () => {
    const res = await as("admin").get(
      "/api/v1/incidents/search?q=conveyor belt section B",
    );

    expect(res.status).toBe(200);
    expect(res.body.data.some((i: any) => i.id === incidentId)).toBe(true);
  });

  it("should search by officer name", async () => {
    const res = await as("admin").get("/api/v1/incidents/search?q=Ramirez");

    expect(res.status).toBe(200);
    expect(res.body.data.some((i: any) => i.id === incidentId)).toBe(true);
  });

  it("should not return results for non-matching query", async () => {
    const res = await as("admin").get(
      "/api/v1/incidents/search?q=xyznonexistent99999",
    );

    expect(res.status).toBe(200);
    expect(res.body.data.some((i: any) => i.id === incidentId)).toBe(false);
  });

  it("should return all incidents when no query is provided", async () => {
    const res = await as("admin").get("/api/v1/incidents/search");

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });
});
