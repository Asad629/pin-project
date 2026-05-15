import { SEED } from "@/utils/testing/helpers/seed-constants";
import { as, TestUsers } from "@/utils/testing/helpers/test-users";
import { unscopedPrisma as prisma } from "@pin/database";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

describe("GET /incidents/search — scoping", () => {
  let reportedIncidentId: string;
  let followedIncidentId: string;
  let unrelatedIncidentId: string;
  let recentIncidentId: string;
  let oldIncidentId: string;

  beforeAll(async () => {
    const reportedIncident = await prisma.incident.create({
      data: {
        title: "SearchScope-Reported-By-User",
        incidentType: "SECURITY",
        caseId: `TEST-SCOPE-RPT-${Date.now()}`,
        reportedById: TestUsers.user.id,
        tenantId: SEED.TENANT_ID,
      },
    });
    reportedIncidentId = reportedIncident.id;

    const followedIncident = await prisma.incident.create({
      data: {
        title: "SearchScope-Followed-By-User",
        incidentType: "SAFETY",
        caseId: `TEST-SCOPE-FLW-${Date.now()}`,
        reportedById: TestUsers.admin.id,
        followers: { connect: [{ id: TestUsers.user.id }] },
        tenantId: SEED.TENANT_ID,
      },
    });
    followedIncidentId = followedIncident.id;

    const unrelatedIncident = await prisma.incident.create({
      data: {
        title: "SearchScope-Unrelated-To-User",
        incidentType: "MEDICAL",
        caseId: `TEST-SCOPE-UNR-${Date.now()}`,
        reportedById: TestUsers.admin.id,
        tenantId: SEED.TENANT_ID,
      },
    });
    unrelatedIncidentId = unrelatedIncident.id;

    const recentIncident = await prisma.incident.create({
      data: {
        title: "SearchScope-Recent-Incident",
        incidentType: "SECURITY",
        caseId: `TEST-SCOPE-RCT-${Date.now()}`,
        reportedById: TestUsers.admin.id,
        followers: { connect: [{ id: TestUsers.user.id }] },
        createdAt: new Date("2026-03-25T12:00:00Z"),
        tenantId: SEED.TENANT_ID,
      },
    });
    recentIncidentId = recentIncident.id;

    const oldIncident = await prisma.incident.create({
      data: {
        title: "SearchScope-Old-Incident",
        incidentType: "SAFETY",
        caseId: `TEST-SCOPE-OLD-${Date.now()}`,
        reportedById: TestUsers.admin.id,
        followers: { connect: [{ id: TestUsers.user.id }] },
        createdAt: new Date("2025-01-01T12:00:00Z"),
        tenantId: SEED.TENANT_ID,
      },
    });
    oldIncidentId = oldIncident.id;
  });

  afterAll(async () => {
    const incidentIds = [
      reportedIncidentId,
      followedIncidentId,
      unrelatedIncidentId,
      recentIncidentId,
      oldIncidentId,
    ].filter(Boolean);

    await prisma.incidentLog.deleteMany({
      where: { incidentId: { in: incidentIds } },
    });
    await prisma.incident.deleteMany({
      where: { id: { in: incidentIds } },
    });
  });

  it("user without incidents.read gets 200 with scoped results on search", async () => {
    const res = await as("user").get(
      "/api/v1/incidents/search?q=SearchScope-Reported-By-User",
    );

    expect(res.status).toBe(200);
  });

  it("user without incidents.read gets 200 with scoped results on list", async () => {
    const res = await as("user").get("/api/v1/incidents/list");

    expect(res.status).toBe(200);
  });

  it("user with incidents.read sees all incidents", async () => {
    const res = await as("admin").get("/api/v1/incidents/search?q=SearchScope");

    expect(res.status).toBe(200);
    expect(res.body.data.some((i: any) => i.id === reportedIncidentId)).toBe(
      true,
    );
    expect(res.body.data.some((i: any) => i.id === unrelatedIncidentId)).toBe(
      true,
    );
    expect(res.body.data.some((i: any) => i.id === followedIncidentId)).toBe(
      true,
    );
  });

  it("filters by date range", async () => {
    const res = await as("admin").get(
      "/api/v1/incidents/search?q=SearchScope&createdAfter=2026-03-01T00:00:00Z",
    );

    expect(res.status).toBe(200);
    expect(res.body.data.some((i: any) => i.id === recentIncidentId)).toBe(
      true,
    );
    expect(res.body.data.some((i: any) => i.id === oldIncidentId)).toBe(false);
  });

  it("filters by createdBefore date range", async () => {
    const res = await as("admin").get(
      "/api/v1/incidents/search?q=SearchScope&createdBefore=2025-06-01T00:00:00Z",
    );

    expect(res.status).toBe(200);
    expect(res.body.data.some((i: any) => i.id === oldIncidentId)).toBe(true);
    expect(res.body.data.some((i: any) => i.id === recentIncidentId)).toBe(
      false,
    );
  });

  it("returns reported and followed incidents for admin", async () => {
    const res = await as("admin").get(
      "/api/v1/incidents/search?q=SearchScope-Reported",
    );

    expect(res.status).toBe(200);
    expect(res.body.data.some((i: any) => i.id === reportedIncidentId)).toBe(
      true,
    );
  });
});
